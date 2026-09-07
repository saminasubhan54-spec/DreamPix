<?php

declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Services\DatabaseService;
use App\Services\PromptService;
use App\Services\CategoryService;
use App\Repositories\PromptRepository;
use App\Repositories\CategoryRepository;
use App\Helpers\CsrfHelper;
use Slim\Psr7\Response;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class PromptController
{
    private \Smarty $smarty;
    private PromptService $promptService;
    private CategoryService $categoryService;

    public function __construct(\Smarty $smarty)
    {
        $this->smarty = $smarty;
        $db = new DatabaseService();
        $promptRepo = new PromptRepository($db);
        $categoryRepo = new CategoryRepository($db);
        $this->promptService = new PromptService($promptRepo);
        $this->categoryService = new CategoryService($categoryRepo);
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

    private function handleImageUpload(ServerRequestInterface $request, array $body): array
    {
        $uploadedFiles = $request->getUploadedFiles();
        if (isset($uploadedFiles['image_file']) && $uploadedFiles['image_file']->getError() === UPLOAD_ERR_OK) {
            /** @var \Psr\Http\Message\UploadedFileInterface $file */
            $file = $uploadedFiles['image_file'];
            $extension = strtolower(pathinfo($file->getClientFilename(), PATHINFO_EXTENSION));
            if (in_array($extension, ['jpg', 'jpeg', 'png', 'webp', 'gif'], true)) {
                $uploadDir = dirname(__DIR__, 3) . '/public/uploads/prompts';
                if (!is_dir($uploadDir)) {
                    mkdir($uploadDir, 0755, true);
                }
                $filename = 'prompt_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $extension;
                $targetPath = $uploadDir . '/' . $filename;
                $file->moveTo($targetPath);
                $body['image_url'] = '/uploads/prompts/' . $filename;
            }
        }
        return $body;
    }

    public function index(ServerRequestInterface $request): ResponseInterface
    {
        $query = $request->getQueryParams();
        $search = $query['search'] ?? '';
        $status = $query['status'] ?? '';
        $type = $query['type'] ?? '';
        $categoryId = !empty($query['category_id']) ? (int) $query['category_id'] : null;
        $page = max(1, (int) ($query['page'] ?? 1));

        $result = $this->promptService->list($search, $status, $categoryId, $page, 20, 'newest', $type);
        $categories = $this->categoryService->getForDropdown();

        $this->smarty->assign('prompts', $result['items']);
        $this->smarty->assign('total', $result['total']);
        $this->smarty->assign('page', $result['page']);
        $this->smarty->assign('per_page', $result['per_page']);
        $this->smarty->assign('total_pages', $result['total_pages']);
        $this->smarty->assign('search', $search);
        $this->smarty->assign('filter_status', $status);
        $this->smarty->assign('filter_type', $type);
        $this->smarty->assign('filter_category_id', $categoryId);
        $this->smarty->assign('categories', $categories);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'prompts');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $success = null;
        if (isset($_GET['success'])) {
            if ($_GET['success'] === 'true' || $_GET['success'] === '1') {
                $success = $_SESSION['success_message'] ?? 'Prompt updated successfully';
                unset($_SESSION['success_message']);
            } else {
                $success = $_GET['success'];
            }
        }
        $this->smarty->assign('success', $success);
        $this->smarty->assign('error', $_GET['error'] ?? null);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('prompts/index.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function create(ServerRequestInterface $request): ResponseInterface
    {
        $categories = $this->categoryService->getForDropdown();

        $this->smarty->assign('prompt', null);
        $this->smarty->assign('categories', $categories);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'prompts');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $this->smarty->assign('errors', []);
        $this->smarty->assign('old', []);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('prompts/create.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function store(ServerRequestInterface $request): ResponseInterface
    {
        $body = $request->getParsedBody() ?? [];
        $csrfToken = $body['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/prompts/create')->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        // Handle uploaded file if present
        $body = $this->handleImageUpload($request, $body);

        $errors = $this->promptService->validate($body);
        if (!empty($errors)) {
            $categories = $this->categoryService->getForDropdown();
            $this->smarty->assign('prompt', null);
            $this->smarty->assign('categories', $categories);
            $this->smarty->assign('errors', $errors);
            $this->smarty->assign('old', $body);
            $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
            $this->smarty->assign('current_page', 'prompts');
            $this->smarty->assign('csrf_token', CsrfHelper::getToken());

            $response = new Response();
            $response->getBody()->write($this->smarty->fetch('prompts/create.tpl'));
            return $response->withHeader('Content-Type', 'text/html');
        }

        try {
            $this->promptService->create($body);
            $_SESSION['success_message'] = 'Prompt created successfully';
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('success=true');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('error=' . urlencode($e->getMessage()));
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }
    }

    public function show(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $prompt = $this->promptService->find($id);

        if (!$prompt) {
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('error=Prompt+not+found');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $tagsArray = !empty($prompt['tags']) ? array_map('trim', explode(',', $prompt['tags'])) : [];
        $this->smarty->assign('prompt', $prompt);
        $this->smarty->assign('tags_array', $tagsArray);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'prompts');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('prompts/show.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function edit(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $prompt = $this->promptService->find($id);

        if (!$prompt) {
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('error=Prompt+not+found');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $categories = $this->categoryService->getForDropdown();

        $this->smarty->assign('prompt', $prompt);
        $this->smarty->assign('categories', $categories);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'prompts');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $this->smarty->assign('errors', []);
        $this->smarty->assign('old', []);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('prompts/edit.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function update(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = $request->getParsedBody() ?? [];
        $csrfToken = $body['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath("/admin/prompts/{$id}/edit")->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        // Handle uploaded file if present
        $body = $this->handleImageUpload($request, $body);

        $errors = $this->promptService->validate($body, $id);
        if (!empty($errors)) {
            $prompt = $this->promptService->find($id);
            $categories = $this->categoryService->getForDropdown();
            $this->smarty->assign('prompt', $prompt);
            $this->smarty->assign('categories', $categories);
            $this->smarty->assign('errors', $errors);
            $this->smarty->assign('old', $body);
            $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
            $this->smarty->assign('current_page', 'prompts');
            $this->smarty->assign('csrf_token', CsrfHelper::getToken());

            $response = new Response();
            $response->getBody()->write($this->smarty->fetch('prompts/edit.tpl'));
            return $response->withHeader('Content-Type', 'text/html');
        }

        try {
            $this->promptService->update($id, $body);
            $_SESSION['success_message'] = 'Prompt updated successfully';
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('success=true');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('error=' . urlencode($e->getMessage()));
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }
    }

    public function delete(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = $request->getParsedBody() ?? [];
        $csrfToken = $body['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        try {
            $this->promptService->delete($id);
            $_SESSION['success_message'] = 'Prompt deleted successfully';
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('success=true');
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('error=' . urlencode($e->getMessage()));
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }

    public function publish(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        try {
            $this->promptService->publish($id);
            $_SESSION['success_message'] = 'Prompt published';
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('success=true');
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('error=' . urlencode($e->getMessage()));
        }
        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }

    public function unpublish(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        try {
            $this->promptService->unpublish($id);
            $_SESSION['success_message'] = 'Prompt unpublished';
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('success=true');
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('error=' . urlencode($e->getMessage()));
        }
        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }

    public function archive(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        try {
            $this->promptService->archive($id);
            $_SESSION['success_message'] = 'Prompt archived';
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('success=true');
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('error=' . urlencode($e->getMessage()));
        }
        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }

    public function updateImage(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = $request->getParsedBody() ?? [];
        $csrfToken = $body['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $body = $this->handleImageUpload($request, $body);
        $imageUrl = trim($body['image_url'] ?? '');

        try {
            $this->promptService->update($id, ['image_url' => $imageUrl]);
            $_SESSION['success_message'] = 'Prompt image updated successfully';
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('success=true');
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/prompts')->withQuery('error=' . urlencode($e->getMessage()));
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }
}
