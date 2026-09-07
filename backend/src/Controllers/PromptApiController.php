<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\PromptService;
use App\Services\ResponseService;
use App\Repositories\PromptRepository;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Slim\Psr7\Response;

class PromptApiController
{
    private PromptService $promptService;
    private PromptRepository $promptRepository;
    private ResponseService $responseService;

    public function __construct(
        PromptService $promptService,
        PromptRepository $promptRepository,
        ResponseService $responseService
    ) {
        $this->promptService = $promptService;
        $this->promptRepository = $promptRepository;
        $this->responseService = $responseService;
    }

    public function index(ServerRequestInterface $request): ResponseInterface
    {
        $params = $request->getQueryParams();
        $page = max(1, (int) ($params['page'] ?? 1));
        $perPage = max(1, min(100, (int) ($params['per_page'] ?? 20)));
        $search = trim((string) ($params['search'] ?? ''));
        
        $categoryId = null;
        if (isset($params['category_id']) && $params['category_id'] !== '') {
            $categoryId = (int) $params['category_id'];
        } elseif (isset($params['category']) && $params['category'] !== '') {
            $catParam = trim((string) $params['category']);
            if (is_numeric($catParam)) {
                $categoryId = (int) $catParam;
            } elseif (strtolower($catParam) !== 'all' && strtolower($catParam) !== 'trending' && !str_contains($catParam, '🔥')) {
                $cleanCat = trim(preg_replace('/[\x{1F300}-\x{1F9FF}]/u', '', $catParam));
                if ($cleanCat !== '') {
                    $db = new \App\Services\DatabaseService();
                    $cat = $db->fetchOne(
                        "SELECT id FROM categories WHERE LOWER(slug) = LOWER(?) OR LOWER(name) = LOWER(?) OR LOWER(name) LIKE LOWER(?) LIMIT 1",
                        [$catParam, $cleanCat, '%' . $cleanCat . '%']
                    );
                    if ($cat) {
                        $categoryId = (int) $cat['id'];
                    }
                }
            }
        }

        $sort = $params['sort'] ?? 'new';
        if (isset($params['category']) && (str_contains($params['category'], 'Trending') || strtolower($params['category']) === 'trending')) {
            $sort = 'trending';
        }

        $result = $this->promptService->list($search, 'approved', $categoryId, $page, $perPage, $sort);

        return $this->responseService->paginated(
            $result['items'],
            $result['total'],
            $result['page'],
            $result['per_page']
        );
    }

    public function show(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $id = (int) ($args['id'] ?? 0);
        $prompt = $this->promptService->find($id);

        if (!$prompt) {
            return $this->responseService->error('Prompt not found', 404);
        }

        $authHeader = $request->getHeaderLine('Authorization');
        $token = null;
        if (!empty($authHeader) && preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            $token = trim($matches[1]);
        }

        $userId = null;
        if (!empty($token)) {
            $db = new \App\Services\DatabaseService();
            $userRepo = new \App\Repositories\UserRepository($db);
            $userService = new \App\Services\UserService($userRepo);
            $userId = $userService->verifyToken($token);
        }

        $isOwner = $userId !== null && !empty($prompt['user_id']) && (int) $prompt['user_id'] === $userId;

        // If prompt was created by a user, it can ONLY be seen by its owner
        if (!empty($prompt['user_id']) && !$isOwner) {
            return $this->responseService->error('Prompt not found', 404);
        }

        $isPublic = empty($prompt['user_id']) && in_array($prompt['status'] ?? '', ['approved', 'published'], true);

        if (empty($prompt['user_id']) && !$isPublic) {
            return $this->responseService->error('Prompt not found', 404);
        }

        if (isset($prompt['user_id']) && $prompt['user_id'] !== null) {
            $prompt['user_id'] = (int) $prompt['user_id'];
        }
        $prompt['is_owner'] = $isOwner;

        return $this->responseService->success($prompt);
    }

    public function search(ServerRequestInterface $request): ResponseInterface
    {
        $params = $request->getQueryParams();
        $query = $params['q'] ?? '';
        $page = (int) ($params['page'] ?? 1);

        if (empty($query)) {
            return $this->responseService->error('Search query is required', 400);
        }

        $result = $this->promptService->list($query, 'approved', null, $page, 20);

        return $this->responseService->paginated(
            $result['items'],
            $result['total'],
            $result['page'],
            $result['per_page']
        );
    }

    public function trending(ServerRequestInterface $request): ResponseInterface
    {
        $result = $this->promptService->list('', 'approved', null, 1, 10);

        return $this->responseService->success(['items' => $result['items']]);
    }

    public function favourite(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $id = (int) ($args['id'] ?? 0);
        $prompt = $this->promptService->find($id);

        if (!$prompt) {
            return $this->responseService->error('Prompt not found', 404);
        }

        $updated = $this->promptService->incrementFavouriteCount($id);

        return $this->responseService->success([
            'id' => $id,
            'favourite_count' => (int) ($updated['favourite_count'] ?? ($prompt['favourite_count'] + 1)),
            'copy_count' => (int) ($updated['copy_count'] ?? $prompt['copy_count']),
        ], 'Added to favourites');
    }

    public function unfavourite(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $id = (int) ($args['id'] ?? 0);
        $prompt = $this->promptService->find($id);

        if (!$prompt) {
            return $this->responseService->error('Prompt not found', 404);
        }

        $updated = $this->promptService->decrementFavouriteCount($id);

        return $this->responseService->success([
            'id' => $id,
            'favourite_count' => (int) ($updated['favourite_count'] ?? max(0, $prompt['favourite_count'] - 1)),
            'copy_count' => (int) ($updated['copy_count'] ?? $prompt['copy_count']),
        ], 'Removed from favourites');
    }

    public function copy(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $id = (int) ($args['id'] ?? 0);
        $prompt = $this->promptService->find($id);

        if (!$prompt) {
            return $this->responseService->error('Prompt not found', 404);
        }

        $updated = $this->promptService->incrementCopyCount($id);

        return $this->responseService->success([
            'id' => $id,
            'favourite_count' => (int) ($updated['favourite_count'] ?? $prompt['favourite_count']),
            'copy_count' => (int) ($updated['copy_count'] ?? ($prompt['copy_count'] + 1)),
        ], 'Copy recorded successfully');
    }
}

