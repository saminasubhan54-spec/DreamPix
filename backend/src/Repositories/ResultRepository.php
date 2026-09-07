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

    public function findByPromptId(int $promptId, ?int $userId = null): array
    {
        if ($userId !== null && $userId > 0) {
            return $this->db->fetchAll(
                "SELECT * FROM prompt_results WHERE prompt_id = ? AND (status = 'approved' OR user_id = ?) ORDER BY created_at DESC",
                [$promptId, $userId]
            );
        }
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

    public function listForAdmin(?string $status = null, ?string $search = null, int $page = 1, int $perPage = 20): array
    {
        $where = ['r.user_id IS NOT NULL'];
        $params = [];

        if (!empty($status) && $status !== 'all') {
            $where[] = "r.status = ?";
            $params[] = $status;
        }

        if (!empty($search)) {
            $term = '%' . trim($search) . '%';
            $where[] = "(p.title LIKE ? OR r.creator_handle LIKE ? OR r.caption LIKE ?)";
            $params[] = $term;
            $params[] = $term;
            $params[] = $term;
        }

        $whereClause = !empty($where) ? 'WHERE ' . implode(' AND ', $where) : '';

        // Count total
        $countSql = "SELECT COUNT(*) as cnt 
                     FROM prompt_results r 
                     LEFT JOIN prompts p ON r.prompt_id = p.id 
                     {$whereClause}";
        $countRow = $this->db->fetchOne($countSql, $params);
        $total = (int) ($countRow['cnt'] ?? 0);

        // Fetch paginated
        $offset = ($page - 1) * $perPage;
        $sql = "SELECT r.*, p.title as prompt_title, u.name as user_name, u.email as user_email 
                FROM prompt_results r 
                LEFT JOIN prompts p ON r.prompt_id = p.id 
                LEFT JOIN users u ON r.user_id = u.id 
                {$whereClause} 
                ORDER BY r.created_at DESC 
                LIMIT {$perPage} OFFSET {$offset}";
        $items = $this->db->fetchAll($sql, $params);

        return [
            'items' => $items,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'total_pages' => (int) ceil($total / $perPage),
        ];
    }

    public function findWithDetails(int $id): ?array
    {
        $sql = "SELECT r.*, p.title as prompt_title, p.prompt_body, u.name as user_name, u.email as user_email,
                       a.name as reviewer_name 
                FROM prompt_results r 
                LEFT JOIN prompts p ON r.prompt_id = p.id 
                LEFT JOIN users u ON r.user_id = u.id 
                LEFT JOIN admin_users a ON r.approved_by = a.id 
                WHERE r.id = ?";
        return $this->db->fetchOne($sql, [$id]);
    }

    public function approve(int $id, int $adminId): bool
    {
        $updated = $this->db->update('prompt_results', [
            'status' => 'approved',
            'approved_by' => $adminId,
            'approved_at' => date('Y-m-d H:i:s'),
            'rejection_reason' => null,
        ], 'id = ?', [$id]);
        return $updated > 0;
    }

    public function reject(int $id, ?string $reason, int $adminId): bool
    {
        $updated = $this->db->update('prompt_results', [
            'status' => 'rejected',
            'rejection_reason' => !empty($reason) ? trim($reason) : null,
            'approved_by' => $adminId,
            'approved_at' => date('Y-m-d H:i:s'),
        ], 'id = ?', [$id]);
        return $updated > 0;
    }

    public function delete(int $id): bool
    {
        $this->db->delete('result_votes', 'result_id = ?', [$id]);
        $this->db->delete('result_reports', 'result_id = ?', [$id]);
        return $this->db->delete('prompt_results', 'id = ?', [$id]) > 0;
    }

    public function countByStatus(string $status): int
    {
        return $this->db->count('prompt_results', 'status = ? AND user_id IS NOT NULL', [$status]);
    }

    public function countAll(): int
    {
        return $this->db->count('prompt_results', 'user_id IS NOT NULL');
    }
}
