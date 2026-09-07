<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ResultRepository;

class ResultService
{
    private ResultRepository $repo;

    public function __construct(ResultRepository $repo)
    {
        $this->repo = $repo;
    }

    public function getByPromptId(int $promptId, ?int $userId = null): array
    {
        return $this->repo->findByPromptId($promptId, $userId);
    }

    public function find(int $id): ?array
    {
        return $this->repo->findById($id);
    }

    public function create(array $data): string
    {
        return $this->repo->create($data);
    }

    public function upvote(int $resultId, ?int $userId): void
    {
        $result = $this->repo->findById($resultId);
        if (!$result) {
            throw new \RuntimeException('Result not found');
        }

        if (!$this->repo->hasUserUpvoted($resultId, $userId)) {
            $this->repo->addUpvote($resultId, $userId);
        }
    }

    public function report(int $resultId, ?int $userId, string $reason): void
    {
        $result = $this->repo->findById($resultId);
        if (!$result) {
            throw new \RuntimeException('Result not found');
        }

        $this->repo->addReport($resultId, $userId, $reason);
    }

    public function listForAdmin(?string $status = null, ?string $search = null, int $page = 1, int $perPage = 20): array
    {
        return $this->repo->listForAdmin($status, $search, $page, $perPage);
    }

    public function findWithDetails(int $id): ?array
    {
        return $this->repo->findWithDetails($id);
    }

    public function approve(int $id, int $adminId): bool
    {
        return $this->repo->approve($id, $adminId);
    }

    public function reject(int $id, ?string $reason, int $adminId): bool
    {
        return $this->repo->reject($id, $reason, $adminId);
    }

    public function delete(int $id): bool
    {
        return $this->repo->delete($id);
    }

    public function countByStatus(string $status): int
    {
        return $this->repo->countByStatus($status);
    }

    public function countAll(): int
    {
        return $this->repo->countAll();
    }
}
