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

    public function getByPromptId(int $promptId): array
    {
        return $this->repo->findByPromptId($promptId);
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
}
