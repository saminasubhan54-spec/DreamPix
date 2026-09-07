<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\PromptRepository;

class PromptService
{
    private PromptRepository $repo;

    public function __construct(PromptRepository $repo)
    {
        $this->repo = $repo;
    }

    public function list(string $search = '', string $status = '', ?int $categoryId = null, int $page = 1, int $perPage = 20, string $sort = 'newest', ?string $type = null): array
    {
        return $this->repo->findAll($search, $status, $categoryId, $page, $perPage, $sort, $type);
    }

    public function listByUser(int $userId, string $status = '', int $page = 1, int $perPage = 20): array
    {
        return $this->repo->findByUser($userId, $status, $page, $perPage);
    }

    public function findUserPrompt(int $id, int $userId): ?array
    {
        return $this->repo->findUserPrompt($id, $userId);
    }

    public function deleteUserPrompt(int $id, int $userId): array
    {
        $prompt = $this->repo->findById($id);

        if (!$prompt) {
            return ['code' => 404, 'message' => 'Prompt not found'];
        }

        if (empty($prompt['user_id']) || (int) $prompt['user_id'] !== $userId) {
            return ['code' => 403, 'message' => 'Forbidden: You do not own this prompt'];
        }

        $this->repo->delete($id);
        return ['code' => 200, 'message' => 'Prompt deleted successfully'];
    }

    public function listUserSubmittedPrompts(string $status = '', string $search = '', int $page = 1, int $perPage = 20): array
    {
        return $this->repo->findUserSubmittedPrompts($status, $search, $page, $perPage);
    }

    public function approveUserPrompt(int $id, int $adminId): int
    {
        return $this->repo->approveUserPrompt($id, $adminId);
    }

    public function rejectUserPrompt(int $id, string $reason = ''): int
    {
        return $this->repo->rejectUserPrompt($id, $reason);
    }

    public function find(int $id): ?array
    {
        return $this->repo->findById($id);
    }

    public function create(array $data): string
    {
        $data = $this->cleanData($data);
        $data['status'] = $data['status'] ?? 'draft';
        $data['copy_count'] = (int) ($data['copy_count'] ?? 0);
        $data['favourite_count'] = (int) ($data['favourite_count'] ?? 0);
        $data['created_at'] = date('Y-m-d H:i:s');
        $data['updated_at'] = date('Y-m-d H:i:s');

        return $this->repo->create($data);
    }

    public function incrementCopyCount(int $id): array
    {
        $this->repo->incrementCopyCount($id);
        return $this->repo->findById($id) ?? [];
    }

    public function incrementFavouriteCount(int $id): array
    {
        $this->repo->incrementFavouriteCount($id);
        return $this->repo->findById($id) ?? [];
    }

    public function decrementFavouriteCount(int $id): array
    {
        $this->repo->decrementFavouriteCount($id);
        return $this->repo->findById($id) ?? [];
    }

    public function update(int $id, array $data): int
    {
        $existing = $this->repo->findById($id);
        if (!$existing) {
            throw new \RuntimeException('Prompt not found');
        }

        $data = $this->cleanData($data);
        $data['updated_at'] = date('Y-m-d H:i:s');

        unset($data['created_at']);
        unset($data['id']);

        return $this->repo->update($id, $data);
    }

    public function delete(int $id): int
    {
        return $this->repo->delete($id);
    }

    public function publish(int $id): int
    {
        return $this->repo->updateStatus($id, 'published');
    }

    public function unpublish(int $id): int
    {
        return $this->repo->updateStatus($id, 'draft');
    }

    public function archive(int $id): int
    {
        return $this->repo->updateStatus($id, 'archived');
    }

    public function total(): int
    {
        return $this->repo->countAll();
    }

    public function countByStatus(string $status): int
    {
        return $this->repo->countByStatus($status);
    }

    public function validate(array $data, ?int $id = null): array
    {
        $errors = [];

        if (empty($data['title']) || trim($data['title']) === '') {
            $errors['title'] = 'Title is required.';
        } elseif (strlen($data['title']) > 255) {
            $errors['title'] = 'Title must not exceed 255 characters.';
        }

        if (empty($data['prompt_body']) || trim($data['prompt_body']) === '') {
            $errors['prompt_body'] = 'Prompt body is required.';
        }

        if (!empty($data['difficulty']) && !in_array($data['difficulty'], ['beginner', 'intermediate', 'advanced'])) {
            $errors['difficulty'] = 'Invalid difficulty level.';
        }

        if (!empty($data['status']) && !in_array($data['status'], ['pending', 'approved', 'rejected', 'draft', 'published', 'archived'])) {
            $errors['status'] = 'Invalid status.';
        }

        if (!empty($data['input_requirement']) && !in_array($data['input_requirement'], ['none', 'text', 'image', 'both'])) {
            $errors['input_requirement'] = 'Invalid input requirement.';
        }

        return $errors;
    }

    private function cleanData(array $data): array
    {
        $allowed = [
            'user_id', 'title', 'prompt_body', 'negative_prompt', 'category_id',
            'tags', 'input_requirement', 'input_notes', 'best_models',
            'difficulty', 'status', 'rejection_reason', 'approved_at', 'approved_by',
            'image_url', 'is_video', 'camera_motion', 'video_aspect_ratio',
            'video_duration', 'framerate', 'seed', 'style', 'copy_count', 'favourite_count'
        ];

        $cleaned = [];
        foreach ($allowed as $field) {
            if (array_key_exists($field, $data)) {
                if ($field === 'user_id' && ($data['user_id'] === '' || $data['user_id'] === null)) {
                    continue;
                }
                if ($field === 'is_video') {
                    $cleaned[$field] = !empty($data['is_video']) ? 1 : 0;
                    continue;
                }
                if (in_array($field, ['copy_count', 'favourite_count'], true)) {
                    $cleaned[$field] = (int) ($data[$field] ?? 0);
                    continue;
                }
                $cleaned[$field] = $data[$field];
            }
        }

        if (empty($cleaned['category_id']) || $cleaned['category_id'] === '0') {
            $cleaned['category_id'] = null;
        }

        return $cleaned;
    }
}
