<?php

declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Services\DatabaseService;
use App\Services\ResultService;
use App\Repositories\ResultRepository;
use App\Helpers\CsrfHelper;
use Slim\Psr7\Response;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class ResultApprovalController
{
    private \Smarty $smarty;
    private ResultService $resultService;

    public function __construct(\Smarty $smarty)
    {
        $this->smarty = $smarty;
        $db = new DatabaseService();
        $resultRepo = new ResultRepository($db);
        $this->resultService = new ResultService($resultRepo);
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
        $search = trim((string) ($query['search'] ?? ''));
        $status = trim((string) ($query['status'] ?? 'pending'));
        $page = max(1, (int) ($query['page'] ?? 1));

        $result = $this->resultService->listForAdmin($status, $search, $page, 20);

        $pendingCount = $this->resultService->countByStatus('pending');
        $approvedCount = $this->resultService->countByStatus('approved');
        $rejectedCount = $this->resultService->countByStatus('rejected');
        $allCount = $this->resultService->countAll();

        $this->smarty->assign('results', $result['items']);
        $this->smarty->assign('total', $result['total']);
        $this->smarty->assign('page', $result['page']);
        $this->smarty->assign('per_page', $result['per_page']);
        $this->smarty->assign('total_pages', $result['total_pages']);
        $this->smarty->assign('search', $search);
        $this->smarty->assign('filter_status', $status);
        $this->smarty->assign('pending_count', $pendingCount);
        $this->smarty->assign('approved_count', $approvedCount);
        $this->smarty->assign('rejected_count', $rejectedCount);
        $this->smarty->assign('all_count', $allCount);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'results');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());

        $success = null;
        if (isset($_GET['success'])) {
            if ($_GET['success'] === 'true' || $_GET['success'] === '1') {
                $success = $_SESSION['success_message'] ?? 'Action completed successfully';
                unset($_SESSION['success_message']);
            } else {
                $success = $_GET['success'];
            }
        }
        $this->smarty->assign('success', $success);
        $this->smarty->assign('error', $_GET['error'] ?? null);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('results/index.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function show(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $item = $this->resultService->findWithDetails($id);

        if (!$item) {
            $uri = $request->getUri()->withPath('/admin/results')->withQuery('error=' . urlencode('Result not found'));
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $this->smarty->assign('item', $item);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'results');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('results/show.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function approve(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = (array) $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? '';
        $redirectStatus = $body['redirect_status'] ?? 'pending';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/results')->withQuery('error=' . urlencode('Invalid security token'));
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        try {
            $adminId = $_SESSION['admin_id'] ?? 1;
            $this->resultService->approve($id, (int) $adminId);
            $_SESSION['success_message'] = "Result #{$id} approved successfully. It is now visible to all users.";
            $uri = $request->getUri()->withPath('/admin/results')->withQuery('status=' . urlencode($redirectStatus) . '&success=true');
        } catch (\Throwable $e) {
            $uri = $request->getUri()->withPath('/admin/results')->withQuery('error=' . urlencode($e->getMessage()));
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }

    public function reject(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = (array) $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? '';
        $reason = trim((string) ($body['rejection_reason'] ?? ''));
        $redirectStatus = $body['redirect_status'] ?? 'pending';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/results')->withQuery('error=' . urlencode('Invalid security token'));
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        try {
            $adminId = $_SESSION['admin_id'] ?? 1;
            $this->resultService->reject($id, $reason, (int) $adminId);
            $_SESSION['success_message'] = "Result #{$id} rejected.";
            $uri = $request->getUri()->withPath('/admin/results')->withQuery('status=' . urlencode($redirectStatus) . '&success=true');
        } catch (\Throwable $e) {
            $uri = $request->getUri()->withPath('/admin/results')->withQuery('error=' . urlencode($e->getMessage()));
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }

    public function delete(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = (array) $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? '';
        $redirectStatus = $body['redirect_status'] ?? 'pending';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/results')->withQuery('error=' . urlencode('Invalid security token'));
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        try {
            $this->resultService->delete($id);
            $_SESSION['success_message'] = "Result #{$id} deleted successfully.";
            $uri = $request->getUri()->withPath('/admin/results')->withQuery('status=' . urlencode($redirectStatus) . '&success=true');
        } catch (\Throwable $e) {
            $uri = $request->getUri()->withPath('/admin/results')->withQuery('error=' . urlencode($e->getMessage()));
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }
}

