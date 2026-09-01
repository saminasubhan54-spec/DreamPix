<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Services\DatabaseService;

class UserRepository
{
    private DatabaseService $db;

    public function __construct(DatabaseService $db)
    {
        $this->db = $db;
    }

    public function findById(int $id): ?array
    {
        return $this->db->fetchOne("SELECT id, name, email, avatar, bio, status, created_at, updated_at FROM users WHERE id = ? LIMIT 1", [$id]);
    }

    public function findByIdWithPassword(int $id): ?array
    {
        return $this->db->fetchOne("SELECT * FROM users WHERE id = ? LIMIT 1", [$id]);
    }

    public function findByEmail(string $email): ?array
    {
        return $this->db->fetchOne("SELECT * FROM users WHERE email = ? LIMIT 1", [trim(strtolower($email))]);
    }

    public function create(array $data): int
    {
        $insertData = [
            'name' => trim($data['name']),
            'email' => trim(strtolower($data['email'])),
            'password' => $data['password'],
            'avatar' => $data['avatar'] ?? null,
            'bio' => $data['bio'] ?? 'AI Prompt Enthusiast',
            'status' => $data['status'] ?? 'active',
            'created_at' => date('Y-m-d H:i:s'),
            'updated_at' => date('Y-m-d H:i:s'),
        ];

        return (int) $this->db->insert('users', $insertData);
    }

    public function update(int $id, array $data): bool
    {
        $updateData = [];
        if (isset($data['name'])) {
            $updateData['name'] = trim($data['name']);
        }
        if (isset($data['email'])) {
            $updateData['email'] = trim(strtolower($data['email']));
        }
        if (isset($data['bio'])) {
            $updateData['bio'] = trim($data['bio']);
        }
        if (isset($data['avatar'])) {
            $updateData['avatar'] = $data['avatar'];
        }
        if (isset($data['status'])) {
            $updateData['status'] = $data['status'];
        }
        if (isset($data['password'])) {
            $updateData['password'] = $data['password'];
        }

        if (empty($updateData)) {
            return true;
        }

        $updateData['updated_at'] = date('Y-m-d H:i:s');
        return $this->db->update('users', $updateData, 'id = ?', [$id]) >= 0;
    }

    public function getAllUsers(): array
    {
        return $this->db->fetchAll("SELECT id, name, email, avatar, bio, status, created_at, updated_at FROM users ORDER BY created_at DESC");
    }

    public function listFiltered(string $search = '', string $status = ''): array
    {
        $where = ['1=1'];
        $params = [];

        if (!empty($search)) {
            $where[] = '(name LIKE ? OR email LIKE ? OR bio LIKE ?)';
            $searchTerm = '%' . $search . '%';
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
        }

        if (!empty($status)) {
            $where[] = 'status = ?';
            $params[] = $status;
        }

        $whereClause = implode(' AND ', $where);
        return $this->db->fetchAll("SELECT id, name, email, avatar, bio, status, created_at, updated_at FROM users WHERE {$whereClause} ORDER BY created_at DESC", $params);
    }

    public function delete(int $id): bool
    {
        return $this->db->delete('users', 'id = ?', [$id]) > 0;
    }
}
