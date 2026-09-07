<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\ResponseService;
use App\Services\DatabaseService;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class SubmissionApiController
{
    private ResponseService $responseService;
    private DatabaseService $db;

    public function __construct(ResponseService $responseService, DatabaseService $db)
    {
        $this->responseService = $responseService;
        $this->db = $db;
    }

    public function store(ServerRequestInterface $request): ResponseInterface
    {
        $userId = (int) $request->getAttribute('user_id');
        if (!$userId) {
            return $this->responseService->error('Unauthorized', 401);
        }

        $data = json_decode((string) $request->getBody(), true);

        if (!$data) {
            return $this->responseService->error('Invalid request body', 400);
        }

        $errors = [];
        if (empty($data['title']) || trim($data['title']) === '') {
            $errors['title'] = 'Title is required';
        }
        if (empty($data['prompt_body']) || trim($data['prompt_body']) === '') {
            $errors['prompt_body'] = 'Prompt body is required';
        }
        if (empty($data['category_id'])) {
            $errors['category_id'] = 'Category is required';
        }

        if (!empty($errors)) {
            return $this->responseService->error('Validation failed', 422, $errors);
        }

        $imageUrl = \App\Helpers\ImageUploadHelper::processImageUrl($data['image_url'] ?? '');

        $submissionData = [
            'user_id' => $userId, // Use authenticated user ID, ignore any frontend user_id
            'title' => trim($data['title']),
            'prompt_body' => trim($data['prompt_body']),
            'negative_prompt' => trim($data['negative_prompt'] ?? ''),
            'category_id' => (int) $data['category_id'],
            'tags' => trim($data['tags'] ?? ''),
            'input_requirement' => $data['input_requirement'] ?? 'none',
            'best_models' => trim($data['best_models'] ?? ''),
            'difficulty' => $data['difficulty'] ?? 'beginner',
            'image_url' => $imageUrl,
            'status' => 'pending', // Local user prompts start with status = pending
            'copy_count' => 0,
            'favourite_count' => 0,
            'created_at' => date('Y-m-d H:i:s'),
            'updated_at' => date('Y-m-d H:i:s'),
        ];

        $id = $this->db->insert('prompts', $submissionData);

        return $this->responseService->success(
            [
                'id' => (int) $id,
                'status' => 'pending'
            ],
            'Your prompt has been submitted for review. It will become visible after admin approval.',
            201
        );
    }
}
