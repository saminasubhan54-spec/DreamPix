<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Services\DatabaseService;

class ResultRepository
{
    private DatabaseService $db;

    public function __construct(DatabaseService $db)
    {
        $this->db = $db;
    }

    public function findByPromptId(int $promptId): array
    {
        return $this->db->fetchAll(
            "SELECT * FROM prompt_results WHERE prompt_id = ? AND status = 'approved' ORDER BY created_at DESC",
            [$promptId]
        );
    }

    public function findById(int $id): ?array
    {
        return $this->db->fetchOne(
            "SELECT * FROM prompt_results WHERE id = ?",
            [$id]
        );
    }

    public function create(array $data): string
    {
        return $this->db->insert('prompt_results', $data);
    }

    public function hasUserUpvoted(int $resultId, ?int $userId): bool
    {
        if ($userId === null) {
            return false;
        }
        $row = $this->db->fetchOne(
            "SELECT id FROM result_votes WHERE result_id = ? AND user_id = ?",
            [$resultId, $userId]
        );
        return $row !== null;
    }

    public function addUpvote(int $resultId, ?int $userId): void
    {
        $this->db->insert('result_votes', [
            'result_id' => $resultId,
            'user_id' => $userId,
        ]);
        $this->db->query(
            "UPDATE prompt_results SET upvotes = upvotes + 1 WHERE id = ?",
            [$resultId]
        );
    }

    public function addReport(int $resultId, ?int $userId, string $reason): void
    {
        $this->db->insert('result_reports', [
            'result_id' => $resultId,
            'user_id' => $userId,
            'reason' => $reason,
        ]);
    }
}
