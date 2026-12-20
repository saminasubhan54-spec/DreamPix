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

    public function deleteAccount(int $id): bool
    {
        $pdo = DatabaseService::getConnection();
        $pdo->beginTransaction();
        $uploadUrls = [];

        try {
            $ownedResults = 'SELECT id FROM prompt_results WHERE user_id = ? OR prompt_id IN (SELECT id FROM prompts WHERE user_id = ?)';
            $uploadUrls = array_column(
                $this->db->fetchAll(
                    "SELECT image_url FROM prompts WHERE user_id = ?
                     UNION ALL
                     SELECT image_url FROM prompt_results WHERE user_id = ?
                        OR prompt_id IN (SELECT id FROM prompts WHERE user_id = ?)",
                    [$id, $id, $id]
                ),
                'image_url'
            );
            $statements = [
                ['DELETE FROM prompt_favourites WHERE user_id = ?', [$id]],
                ["DELETE FROM result_votes WHERE user_id = ? OR result_id IN ({$ownedResults})", [$id, $id, $id]],
                ["DELETE FROM result_reports WHERE user_id = ? OR result_id IN ({$ownedResults})", [$id, $id, $id]],
                ["DELETE FROM prompt_results WHERE user_id = ? OR prompt_id IN (SELECT id FROM prompts WHERE user_id = ?)", [$id, $id]],
                ['DELETE FROM prompts WHERE user_id = ?', [$id]],
                ['DELETE FROM users WHERE id = ?', [$id]],
            ];

            foreach ($statements as [$sql, $params]) {
                $statement = $pdo->prepare($sql);
                $statement->execute($params);
            }

            if ($statement->rowCount() === 0) {
                throw new \RuntimeException('Account not found');
            }

            $pdo->commit();
            $this->removeOwnedUploads($uploadUrls);
            return true;
        } catch (\Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }
    }

    private function removeOwnedUploads(array $urls): void
    {
        $uploadsRoot = realpath(dirname(__DIR__, 2) . '/public/uploads');
        if ($uploadsRoot === false) return;

        foreach ($urls as $url) {
            $path = parse_url((string) $url, PHP_URL_PATH);
            if (!is_string($path) || !preg_match('#^/uploads/(prompts|results)/([^/]+)$#D', $path, $matches)) {
                continue;
            }

            $filePath = realpath($uploadsRoot . DIRECTORY_SEPARATOR . $matches[1] . DIRECTORY_SEPARATOR . $matches[2]);
            if ($filePath === false || !str_starts_with($filePath, $uploadsRoot . DIRECTORY_SEPARATOR) || !is_file($filePath)) {
                continue;
            }

            if (!unlink($filePath)) {
                error_log('Unable to remove uploaded media during account deletion: ' . basename($filePath));
            }
        }
    }
}
