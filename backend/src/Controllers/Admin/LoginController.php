<?php

declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Services\DatabaseService;
use Slim\Psr7\Response;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class LoginController
{
    private \Smarty $smarty;

    public function __construct(\Smarty $smarty)
    {
        $this->smarty = $smarty;
    }

    public function showLogin(ServerRequestInterface $request): ResponseInterface
    {
        $this->smarty->assign('error', $_GET['error'] ?? null);

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('auth/login.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }

    public function login(ServerRequestInterface $request): ResponseInterface
    {
        $body = $request->getParsedBody();
        $email = $body['email'] ?? '';
        $password = $body['password'] ?? '';

        if (empty($email) || empty($password)) {
            $response = new Response();
            $uri = $request->getUri()->withPath('/admin/login')->withQuery('error=Please+enter+email+and+password');
            return $response->withStatus(302)->withHeader('Location', (string) $uri);
        }

        $db = new DatabaseService();
        $user = $db->fetchOne(
            "SELECT * FROM admin_users WHERE email = ? AND status = 'active' LIMIT 1",
            [$email]
        );

        if (!$user || !password_verify($password, $user['password'])) {
            $response = new Response();
            $uri = $request->getUri()->withPath('/admin/login')->withQuery('error=Invalid+email+or+password');
            return $response->withStatus(302)->withHeader('Location', (string) $uri);
        }

        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        $_SESSION['admin_id'] = $user['id'];
        $_SESSION['admin_email'] = $user['email'];
        $_SESSION['admin_name'] = $user['name'];

        $response = new Response();
        $uri = $request->getUri()->withPath('/admin/dashboard');
        return $response->withStatus(302)->withHeader('Location', (string) $uri);
    }

    public function logout(ServerRequestInterface $request): ResponseInterface
    {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        session_destroy();

        $response = new Response();
        $uri = $request->getUri()->withPath('/admin/login');
        return $response->withStatus(302)->withHeader('Location', (string) $uri);
    }
}
