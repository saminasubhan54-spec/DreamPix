<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\CategoryRepository;

class CategoryService
{
    private CategoryRepository $repo;

    public function __construct(CategoryRepository $repo)
    {
        $this->repo = $repo;
    }

    public function list(string $search = '', string $status = '', int $page = 1, int $perPage = 20): array
    {
        return $this->repo->findAll($search, $status, $page, $perPage);
    }

    public function find(int $id): ?array
    {
        return $this->repo->findById($id);
    }

    public function create(array $data): string
    {
        $data['slug'] = $this->generateSlug($data['name'] ?? '');

        if ($this->repo->slugExists($data['slug'])) {
            $data['slug'] = $data['slug'] . '-' . time();
        }

        if (!isset($data['sort_order']) || $data['sort_order'] === '') {
            $data['sort_order'] = $this->repo->getMaxSortOrder() + 1;
        }

        $data['status'] = $data['status'] ?? 'active';
        $data['created_at'] = date('Y-m-d H:i:s');
        $data['updated_at'] = date('Y-m-d H:i:s');

        return $this->repo->create($data);
    }

    public function update(int $id, array $data): int
    {
        $existing = $this->repo->findById($id);
        if (!$existing) {
            throw new \RuntimeException('Category not found');
        }

        if (isset($data['name']) && $data['name'] !== $existing['name']) {
            $data['slug'] = $this->generateSlug($data['name']);
            if ($this->repo->slugExists($data['slug'], $id)) {
                $data['slug'] = $data['slug'] . '-' . time();
            }
        }

        $data['updated_at'] = date('Y-m-d H:i:s');

        unset($data['created_at']);
        unset($data['id']);

        return $this->repo->update($id, $data);
    }

    public function delete(int $id): int
    {
        $promptCount = $this->repo->promptCount($id);
        if ($promptCount > 0) {
            throw new \RuntimeException("Cannot delete category. It has {$promptCount} prompt(s) assigned.");
        }

        return $this->repo->delete($id);
    }

    public function toggleStatus(int $id): int
    {
        $category = $this->repo->findById($id);
        if (!$category) {
            throw new \RuntimeException('Category not found');
        }

        $newStatus = $category['status'] === 'active' ? 'inactive' : 'active';
        return $this->repo->update($id, ['status' => $newStatus, 'updated_at' => date('Y-m-d H:i:s')]);
    }

    public function getForDropdown(): array
    {
        return $this->repo->findAllForDropdown();
    }

    public function total(): int
    {
        return $this->repo->countAll();
    }

    public function validate(array $data, ?int $id = null): array
    {
        $errors = [];

        if (empty($data['name']) || trim($data['name']) === '') {
            $errors['name'] = 'Name is required.';
        } elseif (strlen($data['name']) > 255) {
            $errors['name'] = 'Name must not exceed 255 characters.';
        }

        return $errors;
    }

    private function generateSlug(string $name): string
    {
        $slug = strtolower(trim($name));
        $slug = preg_replace('/[^a-z0-9-]/', '-', $slug);
        $slug = preg_replace('/-+/', '-', $slug);
        $slug = trim($slug, '-');
        return $slug;
    }
}
