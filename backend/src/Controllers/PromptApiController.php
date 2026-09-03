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
        $page = (int) ($params['page'] ?? 1);
        $perPage = (int) ($params['per_page'] ?? 20);
        $search = $params['search'] ?? '';
        $categoryId = isset($params['category_id']) ? (int) $params['category_id'] : null;
        $sort = $params['sort'] ?? 'new';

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

        return $this->responseService->success(null, 'Added to favourites');
    }

    public function unfavourite(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        return $this->responseService->success(null, 'Removed from favourites');
    }
}
