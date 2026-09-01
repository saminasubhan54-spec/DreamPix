<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Services\DatabaseService;

class CategoryRepository
{
    private DatabaseService $db;

    public function __construct(DatabaseService $db)
    {
        $this->db = $db;
    }

    public function findAll(string $search = '', string $status = '', int $page = 1, int $perPage = 20): array
    {
        $where = [];
        $params = [];

        if ($search !== '') {
            $where[] = '(name LIKE ? OR description LIKE ?)';
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
        }

        if ($status !== '') {
            $where[] = 'status = ?';
            $params[] = $status;
        }

        $whereClause = $where ? 'WHERE ' . implode(' AND ', $where) : '';

        $countSql = "SELECT COUNT(*) as cnt FROM categories {$whereClause}";
        $total = (int) $this->db->fetchOne($countSql, $params)['cnt'];

        $offset = ($page - 1) * $perPage;
        $sql = "SELECT * FROM categories {$whereClause} ORDER BY sort_order ASC, name ASC LIMIT {$perPage} OFFSET {$offset}";
        $items = $this->db->fetchAll($sql, $params);

        return [
            'items' => $items,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'total_pages' => (int) ceil($total / $perPage),
        ];
    }

    public function findById(int $id): ?array
    {
        return $this->db->fetchOne("SELECT * FROM categories WHERE id = ?", [$id]);
    }

    public function findBySlug(string $slug): ?array
    {
        return $this->db->fetchOne("SELECT * FROM categories WHERE slug = ?", [$slug]);
    }

    public function create(array $data): string
    {
        return $this->db->insert('categories', $data);
    }

    public function update(int $id, array $data): int
    {
        return $this->db->update('categories', $data, 'id = ?', [$id]);
    }

    public function delete(int $id): int
    {
        return $this->db->delete('categories', 'id = ?', [$id]);
    }

    public function countAll(): int
    {
        return $this->db->count('categories');
    }

    public function countActive(): int
    {
        return $this->db->count('categories', "status = 'active'");
    }

    public function findAllForDropdown(): array
    {
        return $this->db->fetchAll("SELECT id, name FROM categories WHERE status = 'active' ORDER BY sort_order ASC, name ASC");
    }

    public function getMaxSortOrder(): int
    {
        $result = $this->db->fetchOne("SELECT COALESCE(MAX(sort_order), 0) as max_order FROM categories");
        return (int) ($result['max_order'] ?? 0);
    }

    public function slugExists(string $slug, ?int $excludeId = null): bool
    {
        $sql = "SELECT COUNT(*) as cnt FROM categories WHERE slug = ?";
        $params = [$slug];

        if ($excludeId !== null) {
            $sql .= " AND id != ?";
            $params[] = $excludeId;
        }

        $result = $this->db->fetchOne($sql, $params);
        return (int) ($result['cnt'] ?? 0) > 0;
    }

    public function promptCount(int $categoryId): int
    {
        return $this->db->count('prompts', 'category_id = ?', [$categoryId]);
    }
}
