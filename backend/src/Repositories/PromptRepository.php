<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Services\DatabaseService;

class PromptRepository
{
    private DatabaseService $db;

    public function __construct(DatabaseService $db)
    {
        $this->db = $db;
    }

    public function findAll(string $search = '', string $status = '', ?int $categoryId = null, int $page = 1, int $perPage = 20, string $sort = 'newest', ?string $type = null): array
    {
        $where = [];
        $params = [];

        if ($search !== '') {
            $where[] = '(p.title LIKE ? OR p.prompt_body LIKE ? OR p.tags LIKE ? OR p.best_models LIKE ?)';
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
        }

        if ($status === 'approved' || $status === 'published') {
            $where[] = "(p.status = 'approved' OR p.status = 'published')";
        } elseif ($status !== '') {
            $where[] = 'p.status = ?';
            $params[] = $status;
        }

        if ($categoryId !== null) {
            $where[] = 'p.category_id = ?';
            $params[] = $categoryId;
        }

        if ($type === 'video' || $type === '1') {
            $where[] = 'p.is_video = 1';
        } elseif ($type === 'photo' || $type === '0') {
            $where[] = 'p.is_video = 0';
        }

        $whereClause = $where ? 'WHERE ' . implode(' AND ', $where) : '';

        $countSql = "SELECT COUNT(*) as cnt FROM prompts p {$whereClause}";
        $total = (int) $this->db->fetchOne($countSql, $params)['cnt'];

        $orderBy = 'p.id DESC';
        if ($sort === 'popular') {
            $orderBy = 'p.copy_count DESC, p.favourite_count DESC, p.id DESC';
        } elseif ($sort === 'trending') {
            $orderBy = 'p.favourite_count DESC, p.copy_count DESC, p.id DESC';
        } elseif ($sort === 'oldest') {
            $orderBy = 'p.id ASC';
        }

        $offset = ($page - 1) * $perPage;
        $sql = "SELECT p.*, c.name as category_name 
                FROM prompts p 
                LEFT JOIN categories c ON p.category_id = c.id 
                {$whereClause} 
                ORDER BY {$orderBy} 
                LIMIT {$perPage} OFFSET {$offset}";
        $items = $this->db->fetchAll($sql, $params);

        return [
            'items' => $items,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'total_pages' => (int) ceil($total / max(1, $perPage)),
        ];
    }

    public function findByUser(int $userId, string $status = '', int $page = 1, int $perPage = 20): array
    {
        $where = ['p.user_id = ?'];
        $params = [$userId];

        if ($status === 'approved' || $status === 'published') {
            $where[] = "(p.status = 'approved' OR p.status = 'published')";
        } elseif ($status !== '' && $status !== 'all') {
            $where[] = 'p.status = ?';
            $params[] = $status;
        }

        $whereClause = 'WHERE ' . implode(' AND ', $where);

        $countSql = "SELECT COUNT(*) as cnt FROM prompts p {$whereClause}";
        $total = (int) $this->db->fetchOne($countSql, $params)['cnt'];

        $offset = ($page - 1) * $perPage;
        $sql = "SELECT p.*, c.name as category_name 
                FROM prompts p 
                LEFT JOIN categories c ON p.category_id = c.id 
                {$whereClause} 
                ORDER BY p.created_at DESC 
                LIMIT {$perPage} OFFSET {$offset}";
        $items = $this->db->fetchAll($sql, $params);

        return [
            'items' => $items,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'total_pages' => (int) ceil($total / max(1, $perPage)),
        ];
    }

    public function findUserPrompt(int $id, int $userId): ?array
    {
        return $this->db->fetchOne(
            "SELECT p.*, c.name as category_name 
             FROM prompts p 
             LEFT JOIN categories c ON p.category_id = c.id 
             WHERE p.id = ? AND p.user_id = ?",
            [$id, $userId]
        );
    }

    public function findUserSubmittedPrompts(string $status = '', string $search = '', int $page = 1, int $perPage = 20): array
    {
        $where = ['p.user_id IS NOT NULL'];
        $params = [];

        if ($status !== '' && $status !== 'all') {
            $where[] = 'p.status = ?';
            $params[] = $status;
        }

        if ($search !== '') {
            $where[] = '(p.title LIKE ? OR p.prompt_body LIKE ? OR u.name LIKE ? OR u.email LIKE ?)';
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
        }

        $whereClause = 'WHERE ' . implode(' AND ', $where);

        $countSql = "SELECT COUNT(*) as cnt 
                    FROM prompts p 
                    LEFT JOIN users u ON p.user_id = u.id 
                    {$whereClause}";
        $total = (int) $this->db->fetchOne($countSql, $params)['cnt'];

        $offset = ($page - 1) * $perPage;
        $sql = "SELECT p.*, c.name as category_name, u.name as user_name, u.email as user_email 
                FROM prompts p 
                LEFT JOIN categories c ON p.category_id = c.id 
                LEFT JOIN users u ON p.user_id = u.id 
                {$whereClause} 
                ORDER BY p.created_at DESC 
                LIMIT {$perPage} OFFSET {$offset}";
        $items = $this->db->fetchAll($sql, $params);

        return [
            'items' => $items,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'total_pages' => (int) ceil($total / max(1, $perPage)),
        ];
    }

    public function approveUserPrompt(int $id, int $adminId): int
    {
        return $this->db->update('prompts', [
            'status' => 'approved',
            'approved_at' => date('Y-m-d H:i:s'),
            'approved_by' => $adminId,
            'rejection_reason' => null,
            'updated_at' => date('Y-m-d H:i:s'),
        ], 'id = ?', [$id]);
    }

    public function rejectUserPrompt(int $id, string $reason = ''): int
    {
        return $this->db->update('prompts', [
            'status' => 'rejected',
            'rejection_reason' => $reason,
            'updated_at' => date('Y-m-d H:i:s'),
        ], 'id = ?', [$id]);
    }

    public function findById(int $id): ?array
    {
        return $this->db->fetchOne(
            "SELECT p.*, c.name as category_name 
             FROM prompts p 
             LEFT JOIN categories c ON p.category_id = c.id 
             WHERE p.id = ?",
            [$id]
        );
    }

    public function create(array $data): string
    {
        return $this->db->insert('prompts', $data);
    }

    public function update(int $id, array $data): int
    {
        return $this->db->update('prompts', $data, 'id = ?', [$id]);
    }

    public function delete(int $id): int
    {
        return $this->db->delete('prompts', 'id = ?', [$id]);
    }

    public function updateStatus(int $id, string $status): int
    {
        return $this->db->update('prompts', ['status' => $status, 'updated_at' => date('Y-m-d H:i:s')], 'id = ?', [$id]);
    }

    public function countAll(): int
    {
        return $this->db->count('prompts');
    }

    public function countByStatus(string $status): int
    {
        if ($status === 'published' || $status === 'approved') {
            return $this->db->count('prompts', "(status = 'published' OR status = 'approved')");
        }
        return $this->db->count('prompts', "status = ?", [$status]);
    }

    public function countUserSubmittedByStatus(string $status = ''): int
    {
        if ($status !== '' && $status !== 'all') {
            return $this->db->count('prompts', "user_id IS NOT NULL AND status = ?", [$status]);
        }
        return $this->db->count('prompts', "user_id IS NOT NULL");
    }

    public function incrementCopyCount(int $id): int
    {
        $stmt = $this->db->query("UPDATE prompts SET copy_count = copy_count + 1 WHERE id = ?", [$id]);
        return $stmt->rowCount();
    }

    public function incrementFavouriteCount(int $id): int
    {
        $stmt = $this->db->query("UPDATE prompts SET favourite_count = favourite_count + 1 WHERE id = ?", [$id]);
        return $stmt->rowCount();
    }

    public function decrementFavouriteCount(int $id): int
    {
        $stmt = $this->db->query("UPDATE prompts SET favourite_count = GREATEST(0, favourite_count - 1) WHERE id = ?", [$id]);
        return $stmt->rowCount();
    }
}
