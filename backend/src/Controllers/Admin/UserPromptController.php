<?php

declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Services\DatabaseService;
use App\Services\PromptService;
use App\Repositories\PromptRepository;
use App\Helpers\CsrfHelper;
use Slim\Psr7\Response;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class UserPromptController
{
    private \Smarty $smarty;
    private PromptService $promptService;

    public function __construct(\Smarty $smarty)
    {
        $this->smarty = $smarty;
        $db = new DatabaseService();
        $promptRepo = new PromptRepository($db);
        $this->promptService = new PromptService($promptRepo);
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

        $result = $this->promptService->listUserSubmittedPrompts($status, $search, $page, 20);

        $this->smarty->assign('prompts', $result['items']);
        $this->smarty->assign('total', $result['total']);
        $this->smarty->assign('page', $result['page']);
        $this->smarty->assign('per_page', $result['per_page']);
        $this->smarty->assign('total_pages', $result['total_pages']);
        $this->smarty->assign('search', $search);
        $this->smarty->assign('filter_status', $status);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'user_prompts');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $success = null;
        if (isset($_GET['success'])) {
            if ($_GET['success'] === 'true' || $_GET['success'] === '1') {
                $success = $_SESSION['success_message'] ?? 'User prompt updated successfully';
                unset($_SESSION['success_message']);
            } else {
                $success = $_GET['success'];
            }
        }
        $this->smarty->assign('success', $success);
        $this->smarty->assign('error', $_GET['error'] ?? null);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('user_prompts/index.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function show(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $prompt = $this->promptService->find($id);

        if (!$prompt || empty($prompt['user_id'])) {
            $uri = $request->getUri()->withPath('/admin/user-prompts')->withQuery('error=User+prompt+not+found');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $this->smarty->assign('prompt', $prompt);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'user_prompts');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('user_prompts/show.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function approve(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/user-prompts')->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        try {
            $adminId = $_SESSION['admin_id'] ?? 1;
            $this->promptService->approveUserPrompt($id, (int) $adminId);
            $_SESSION['success_message'] = 'Prompt approved successfully. It is now publicly visible.';
            $uri = $request->getUri()->withPath('/admin/user-prompts')->withQuery('success=true');
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/user-prompts')->withQuery('error=' . urlencode($e->getMessage()));
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }

    public function reject(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? '';
        $reason = trim($body['rejection_reason'] ?? '');

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/user-prompts')->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        try {
            $this->promptService->rejectUserPrompt($id, $reason);
            $_SESSION['success_message'] = 'Prompt rejected.';
            $uri = $request->getUri()->withPath('/admin/user-prompts')->withQuery('success=true');
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/user-prompts')->withQuery('error=' . urlencode($e->getMessage()));
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }

    public function delete(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/user-prompts')->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        try {
            $this->promptService->delete($id);
            $_SESSION['success_message'] = 'User prompt deleted successfully';
            $uri = $request->getUri()->withPath('/admin/user-prompts')->withQuery('success=true');
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/user-prompts')->withQuery('error=' . urlencode($e->getMessage()));
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }
}
