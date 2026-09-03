<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\ResultService;
use App\Services\ResponseService;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Slim\Psr7\Response;

class ResultApiController
{
    private ResultService $resultService;
    private ResponseService $responseService;

    public function __construct(
        ResultService $resultService,
        ResponseService $responseService
    ) {
        $this->resultService = $resultService;
        $this->responseService = $responseService;
    }

    public function getByPromptId(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $promptId = (int) ($args['id'] ?? 0);

        if ($promptId <= 0) {
            return $this->responseService->error('Invalid prompt ID', 400);
        }

        try {
            $results = $this->resultService->getByPromptId($promptId);
            return $this->responseService->success(['items' => $results]);
        } catch (\Throwable $e) {
            return $this->responseService->error('Failed to load results', 500);
        }
    }

    public function store(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $data = (array) ($request->getParsedBody() ?? []);
        if (empty($data) && !empty($_POST)) {
            $data = $_POST;
        }
        $uploadedFiles = $request->getUploadedFiles();

        $promptId = (int) ($data['prompt_id'] ?? 0);
        if ($promptId <= 0) {
            return $this->responseService->error('prompt_id is required', 422);
        }

        $imageUrl = $data['image_url'] ?? '';

        // Check if a file was uploaded
        $imageFile = $uploadedFiles['image'] ?? $uploadedFiles['image_file'] ?? null;
        if ($imageFile instanceof \Psr\Http\Message\UploadedFileInterface && $imageFile->getError() === UPLOAD_ERR_OK) {
            $extension = strtolower(pathinfo($imageFile->getClientFilename() ?? '', PATHINFO_EXTENSION));
            if (empty($extension)) {
                $clientMediaType = $imageFile->getClientMediaType() ?? '';
                $mimeMap = [
                    'image/jpeg' => 'jpg',
                    'image/jpg' => 'jpg',
                    'image/png' => 'png',
                    'image/webp' => 'webp',
                    'image/gif' => 'gif',
                ];
                $extension = $mimeMap[$clientMediaType] ?? 'jpg';
            }

            if (!in_array($extension, ['jpg', 'jpeg', 'png', 'webp', 'gif'], true)) {
                return $this->responseService->error('Invalid image type. Supported: JPG, PNG, WEBP, GIF', 422);
            }

            $uploadDir = dirname(__DIR__, 2) . '/public/uploads/results';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }

            $filename = 'result_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $extension;
            $targetPath = $uploadDir . '/' . $filename;
            $imageFile->moveTo($targetPath);
            $imageUrl = '/uploads/results/' . $filename;
        } elseif (!empty($imageUrl) && preg_match('/^data:image\/(\w+);base64,(.*)$/s', $imageUrl, $matches)) {
            // Support base64 image strings
            $type = strtolower($matches[1]);
            if ($type === 'jpeg') {
                $type = 'jpg';
            }
            $imageData = base64_decode($matches[2]);
            if ($imageData !== false) {
                $uploadDir = dirname(__DIR__, 2) . '/public/uploads/results';
                if (!is_dir($uploadDir)) {
                    mkdir($uploadDir, 0755, true);
                }
                $filename = 'result_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $type;
                $targetPath = $uploadDir . '/' . $filename;
                file_put_contents($targetPath, $imageData);
                $imageUrl = '/uploads/results/' . $filename;
            }
        }

        if (empty($imageUrl)) {
            return $this->responseService->error('image_url or uploaded image file is required', 422);
        }

        // Check if user is authenticated via Bearer token
        $userId = null;
        $creatorHandle = trim((string) ($data['creator_handle'] ?? ''));

        $authHeader = $request->getHeaderLine('Authorization');
        if (!empty($authHeader) && preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            $token = trim($matches[1]);
            try {
                $db = new \App\Services\DatabaseService();
                $userRepo = new \App\Repositories\UserRepository($db);
                $userService = new \App\Services\UserService($userRepo);
                $verifiedId = $userService->verifyToken($token);
                if ($verifiedId !== null) {
                    $userId = $verifiedId;
                    $user = $userRepo->findById($userId);
                    if ($user && empty($creatorHandle)) {
                        $creatorHandle = '@' . ltrim($user['name'] ?? 'creator', '@');
                    }
                }
            } catch (\Throwable $ignored) {
            }
        }

        if (empty($creatorHandle)) {
            $creatorHandle = 'Anonymous';
        }

        try {
            $id = $this->resultService->create([
                'prompt_id' => $promptId,
                'user_id' => $userId,
                'image_url' => $imageUrl,
                'caption' => !empty($data['caption']) ? trim((string) $data['caption']) : null,
                'creator_handle' => $creatorHandle,
                'status' => 'pending',
            ]);
            return $this->responseService->success([
                'id' => (int) $id,
                'status' => 'pending',
                'image_url' => $imageUrl,
            ], 'Result uploaded and pending admin approval', 201);
        } catch (\Throwable $e) {
            return $this->responseService->error('Failed to upload result: ' . $e->getMessage(), 500);
        }
    }

    public function upvote(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $id = (int) ($args['id'] ?? 0);

        if ($id <= 0) {
            return $this->responseService->error('Invalid result ID', 400);
        }

        try {
            $this->resultService->upvote($id, null);
            return $this->responseService->success(null, 'Upvoted');
        } catch (\RuntimeException $e) {
            return $this->responseService->error($e->getMessage(), 404);
        } catch (\Throwable $e) {
            return $this->responseService->error('Failed to upvote', 500);
        }
    }

    public function report(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $id = (int) ($args['id'] ?? 0);
        $data = (array) $request->getParsedBody();

        if ($id <= 0) {
            return $this->responseService->error('Invalid result ID', 400);
        }

        $reason = $data['reason'] ?? 'inappropriate';

        try {
            $this->resultService->report($id, null, $reason);
            return $this->responseService->success(null, 'Reported');
        } catch (\RuntimeException $e) {
            return $this->responseService->error($e->getMessage(), 404);
        } catch (\Throwable $e) {
            return $this->responseService->error('Failed to report', 500);
        }
    }

    public function adminList(ServerRequestInterface $request, Response $response): ResponseInterface
    {
        $query = $request->getQueryParams();
        $status = trim((string) ($query['status'] ?? 'pending'));
        $search = trim((string) ($query['search'] ?? ''));
        $page = max(1, (int) ($query['page'] ?? 1));
        $perPage = min(100, max(1, (int) ($query['per_page'] ?? 20)));

        try {
            $data = $this->resultService->listForAdmin($status, $search, $page, $perPage);
            return $this->responseService->success($data);
        } catch (\Throwable $e) {
            return $this->responseService->error('Failed to fetch results', 500);
        }
    }

    public function adminApprove(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $id = (int) ($args['id'] ?? 0);
        if ($id <= 0) {
            return $this->responseService->error('Invalid result ID', 400);
        }

        try {
            $this->resultService->approve($id, 1);
            return $this->responseService->success(['id' => $id, 'status' => 'approved'], 'Result approved');
        } catch (\Throwable $e) {
            return $this->responseService->error('Failed to approve result', 500);
        }
    }

    public function adminReject(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $id = (int) ($args['id'] ?? 0);
        $body = (array) $request->getParsedBody();
        $reason = trim((string) ($body['rejection_reason'] ?? $body['reason'] ?? ''));

        if ($id <= 0) {
            return $this->responseService->error('Invalid result ID', 400);
        }

        try {
            $this->resultService->reject($id, $reason, 1);
            return $this->responseService->success(['id' => $id, 'status' => 'rejected'], 'Result rejected');
        } catch (\Throwable $e) {
            return $this->responseService->error('Failed to reject result', 500);
        }
    }

    public function adminDelete(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $id = (int) ($args['id'] ?? 0);
        if ($id <= 0) {
            return $this->responseService->error('Invalid result ID', 400);
        }

        try {
            $this->resultService->delete($id);
            return $this->responseService->success(null, 'Result deleted');
        } catch (\Throwable $e) {
            return $this->responseService->error('Failed to delete result', 500);
        }
    }
}
