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
        $data = (array) $request->getParsedBody();

        if (empty($data['prompt_id'])) {
            return $this->responseService->error('prompt_id is required', 422);
        }

        if (empty($data['image_url'])) {
            return $this->responseService->error('image_url is required', 422);
        }

        try {
            $id = $this->resultService->create([
                'prompt_id' => (int) $data['prompt_id'],
                'image_url' => $data['image_url'],
                'caption' => $data['caption'] ?? null,
                'creator_handle' => $data['creator_handle'] ?? 'Anonymous',
            ]);
            return $this->responseService->success(['id' => (int) $id], 'Result uploaded', 201);
        } catch (\Throwable $e) {
            return $this->responseService->error('Failed to upload result', 500);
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
}
