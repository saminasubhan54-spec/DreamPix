<?php

declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Services\DatabaseService;
use App\Repositories\UserRepository;
use App\Helpers\CsrfHelper;
use Slim\Psr7\Response;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class UserController
{
    private \Smarty $smarty;
    private UserRepository $userRepo;

    public function __construct(\Smarty $smarty)
    {
        $this->smarty = $smarty;
        $db = new DatabaseService();
        $this->userRepo = new UserRepository($db);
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
        $search = trim($query['search'] ?? '');
        $status = trim($query['status'] ?? '');

        $users = $this->userRepo->listFiltered($search, $status);

        $this->smarty->assign('users', $users);
        $this->smarty->assign('search', $search);
        $this->smarty->assign('filter_status', $status);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'users');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $success = null;
        if (isset($_GET['success'])) {
            if ($_GET['success'] === 'true' || $_GET['success'] === '1') {
                $success = $_SESSION['success_message'] ?? 'User updated successfully';
                unset($_SESSION['success_message']);
            } else {
                $success = $_GET['success'];
            }
        }
        $this->smarty->assign('success', $success);
        $this->smarty->assign('error', $_GET['error'] ?? null);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('users/index.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function create(ServerRequestInterface $request): ResponseInterface
    {
        $this->smarty->assign('user', null);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'users');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $this->smarty->assign('errors', []);
        $this->smarty->assign('old', []);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('users/create.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function store(ServerRequestInterface $request): ResponseInterface
    {
        $body = $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/users/create')->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $name = trim($body['name'] ?? '');
        $email = trim(strtolower($body['email'] ?? ''));
        $password = $body['password'] ?? '';
        $bio = trim($body['bio'] ?? '');
        $status = $body['status'] ?? 'active';

        $errors = [];
        if (empty($name)) {
            $errors['name'] = 'Full name is required';
        }
        if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'A valid email address is required';
        } else {
            $existing = $this->userRepo->findByEmail($email);
            if ($existing !== null) {
                $errors['email'] = 'A user with this email address already exists';
            }
        }
        if (empty($password) || strlen($password) < 6) {
            $errors['password'] = 'Password must be at least 6 characters long';
        }

        if (!empty($errors)) {
            $this->smarty->assign('user', null);
            $this->smarty->assign('errors', $errors);
            $this->smarty->assign('old', $body);
            $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
            $this->smarty->assign('current_page', 'users');
            $this->smarty->assign('csrf_token', CsrfHelper::getToken());

            $response = new Response();
            $response->getBody()->write($this->smarty->fetch('users/create.tpl'));
            return $response->withHeader('Content-Type', 'text/html');
        }

        try {
            $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
            $this->userRepo->create([
                'name' => $name,
                'email' => $email,
                'password' => $hashedPassword,
                'bio' => $bio ?: 'AI Prompt Enthusiast',
                'status' => $status,
            ]);
            $_SESSION['success_message'] = 'User created successfully';

            $uri = $request->getUri()->withPath('/admin/users')->withQuery('success=true');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/users')->withQuery('error=' . urlencode($e->getMessage()));
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }
    }

    public function edit(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $user = $this->userRepo->findById($id);

        if (!$user) {
            $uri = $request->getUri()->withPath('/admin/users')->withQuery('error=User+not+found');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $this->smarty->assign('user', $user);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('current_page', 'users');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $this->smarty->assign('errors', []);
        $this->smarty->assign('old', []);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('users/edit.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function update(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath("/admin/users/{$id}/edit")->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $name = trim($body['name'] ?? '');
        $email = trim(strtolower($body['email'] ?? ''));
        $password = $body['password'] ?? '';
        $bio = trim($body['bio'] ?? '');
        $status = $body['status'] ?? 'active';

        $user = $this->userRepo->findById($id);
        if (!$user) {
            $uri = $request->getUri()->withPath('/admin/users')->withQuery('error=User+not+found');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $errors = [];
        if (empty($name)) {
            $errors['name'] = 'Full name is required';
        }
        if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'A valid email address is required';
        } else {
            $existing = $this->userRepo->findByEmail($email);
            if ($existing !== null && (int)$existing['id'] !== $id) {
                $errors['email'] = 'Email address is already in use by another account';
            }
        }
        if (!empty($password) && strlen($password) < 6) {
            $errors['password'] = 'New password must be at least 6 characters long';
        }

        if (!empty($errors)) {
            $this->smarty->assign('user', $user);
            $this->smarty->assign('errors', $errors);
            $this->smarty->assign('old', $body);
            $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
            $this->smarty->assign('current_page', 'users');
            $this->smarty->assign('csrf_token', CsrfHelper::getToken());

            $response = new Response();
            $response->getBody()->write($this->smarty->fetch('users/edit.tpl'));
            return $response->withHeader('Content-Type', 'text/html');
        }

        try {
            $updateData = [
                'name' => $name,
                'email' => $email,
                'bio' => $bio,
                'status' => $status,
            ];
            if (!empty($password)) {
                $updateData['password'] = password_hash($password, PASSWORD_DEFAULT);
            }

            $this->userRepo->update($id, $updateData);
            $_SESSION['success_message'] = 'User updated successfully';

            $uri = $request->getUri()->withPath('/admin/users')->withQuery('success=true');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/users')->withQuery('error=' . urlencode($e->getMessage()));
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }
    }

    public function delete(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $body = $request->getParsedBody();
        $csrfToken = $body['csrf_token'] ?? $request->getQueryParams()['csrf_token'] ?? '';

        if (!CsrfHelper::validateToken($csrfToken)) {
            $uri = $request->getUri()->withPath('/admin/users')->withQuery('error=Invalid+security+token');
            return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
        }

        try {
            $this->userRepo->delete($id);
            $_SESSION['success_message'] = 'User deleted successfully';
            $uri = $request->getUri()->withPath('/admin/users')->withQuery('success=true');
        } catch (\Exception $e) {
            $uri = $request->getUri()->withPath('/admin/users')->withQuery('error=' . urlencode($e->getMessage()));
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }

    public function toggleStatus(ServerRequestInterface $request): ResponseInterface
    {
        $id = $this->getRouteId($request);
        $user = $this->userRepo->findById($id);

        if ($user) {
            $newStatus = ($user['status'] ?? 'active') === 'active' ? 'inactive' : 'active';
            $this->userRepo->update($id, ['status' => $newStatus]);
            $_SESSION['success_message'] = $newStatus === 'active' ? 'User activated' : 'User deactivated';
            $uri = $request->getUri()->withPath('/admin/users')->withQuery('success=true');
        } else {
            $uri = $request->getUri()->withPath('/admin/users')->withQuery('error=User+not+found');
        }

        return (new Response())->withStatus(302)->withHeader('Location', (string) $uri);
    }
}
