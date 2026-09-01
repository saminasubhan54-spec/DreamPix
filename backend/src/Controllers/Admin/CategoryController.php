<?php

declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Services\DatabaseService;
use App\Services\CategoryService;
use App\Repositories\CategoryRepository;
use App\Helpers\CsrfHelper;
use Slim\Psr7\Response;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class CategoryController
{
    private \Smarty $smarty;
    private CategoryService $service;

    public function __construct(\Smarty $smarty)
    {
        $this->smarty = $smarty;
        $db = new DatabaseService();
        $repo = new CategoryRepository($db);
        $this->service = new CategoryService($repo);
    }

    private function getRouteId(ServerRequestInterface $request): int
    {
        $route = $request->getAttribute('route');
        if ($route !== null) {
            return (int) $route->getArgument('id');
        }
        $path = $request->getUri()->getPath();
        if (preg_match('#/(\d+)(?:/|$)#', $path, $m)) {
            return (int) $m[1];
        }
        return 0;
    }

    public function index(ServerRequestInterface $request): ResponseInterface
    {
        $query = $request->getQueryParams();
        $search = $query['search'] ?? '';
        $status = $query['status'] ?? '';
        $page = max(1, (int) ($query['page'] ?? 1));

        $result = $this->service->list($search, $status, $page);

        $this->smarty->assign('categories', $result['items']);
        $this->smarty->assign('total', $result['total']);
        $this->smarty->assign('page', $result['page']);
        $this->smarty->assign('per_page', $result['per_page']);
        $this->smarty->assign('total_pages', $result['total_pages']);
        $this->smarty->assign('search', $search);
        $this->smarty->assign('filter_status', $status);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'categories');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $success = null;
        if (isset($_GET['success'])) {
            if ($_GET['success'] === 'true' || $_GET['success'] === '1') {
                $success = $_SESSION['success_message'] ?? 'Category updated successfully';
                unset($_SESSION['success_message']);
            } else {
                $success = $_GET['success'];
            }
        }
        $this->smarty->assign('success', $success);
        $this->smarty->assign('error', $_GET['error'] ?? null);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('categories/index.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function create(ServerRequestInterface $request): ResponseInterface
    {
        $this->smarty->assign('category', null);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'categories');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $this->smarty->assign('errors', []);
        $this->smarty->assign('old', []);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('categories/create.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function store(ServerRequestInterface $request): ResponseInterface
    {
        $body = $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/categories/create')->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $errors = $this->service->validate($body);
        if (!empty($errors)) {
            $this->smarty->assign('category', null);
            $this->smarty->assign('errors', $errors);
            $this->smarty->assign('old', $body);
            $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
            $this->smarty->assign('current_page', 'categories');
            $this->smarty->assign('csrf_token', CsrfHelper::getToken());

            $response = new Response();
            $response->getBody()->write($this->smarty->fetch('categories/create.tpl'));
            return $response->withHeader('Content-Type', 'text/html');
        }

        try {
            $data = [
                'name' => trim($body['name']),
                'description' => trim($body['description'] ?? ''),
                'icon' => trim($body['icon'] ?? ''),
                'status' => $body['status'] ?? 'active',
                'sort_order' => (int) ($body['sort_order'] ?? 0),
            ];

            $this->service->create($data);
            $_SESSION['success_message'] = 'Category created successfully';

            $uri = $request->getUri()->withPath('/admin/categories')->withQuery('success=true');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/categories')->withQuery('error=' . urlencode($e->getMessage()));
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }
    }

    public function edit(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $category = $this->service->find($id);

        if (!$category) {
            $uri = $request->getUri()->withPath('/admin/categories')->withQuery('error=Category+not+found');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $this->smarty->assign('category', $category);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'categories');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $this->smarty->assign('errors', []);
        $this->smarty->assign('old', []);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('categories/edit.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function update(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath("/admin/categories/{$id}/edit")->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $errors = $this->service->validate($body, $id);
        if (!empty($errors)) {
            $category = $this->service->find($id);
            $this->smarty->assign('category', $category);
            $this->smarty->assign('errors', $errors);
            $this->smarty->assign('old', $body);
            $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
            $this->smarty->assign('current_page', 'categories');
            $this->smarty->assign('csrf_token', CsrfHelper::getToken());

            $response = new Response();
            $response->getBody()->write($this->smarty->fetch('categories/edit.tpl'));
            return $response->withHeader('Content-Type', 'text/html');
        }

        try {
            $data = [
                'name' => trim($body['name']),
                'description' => trim($body['description'] ?? ''),
                'icon' => trim($body['icon'] ?? ''),
                'status' => $body['status'] ?? 'active',
                'sort_order' => (int) ($body['sort_order'] ?? 0),
            ];

            $this->service->update($id, $data);
            $_SESSION['success_message'] = 'Category updated successfully';

            $uri = $request->getUri()->withPath('/admin/categories')->withQuery('success=true');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/categories')->withQuery('error=' . urlencode($e->getMessage()));
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }
    }

    public function delete(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? $request->getQueryParams()['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/categories')->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        try {
            $this->service->delete($id);
            $_SESSION['success_message'] = 'Category deleted successfully';
            $uri = $request->getUri()->withPath('/admin/categories')->withQuery('success=true');
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/categories')->withQuery('error=' . urlencode($e->getMessage()));
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }

    public function toggleStatus(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);

        try {
            $this->service->toggleStatus($id);
            $_SESSION['success_message'] = 'Category status toggled';
            $uri = $request->getUri()->withPath('/admin/categories')->withQuery('success=true');
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/categories')->withQuery('error=' . urlencode($e->getMessage()));
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }
}
