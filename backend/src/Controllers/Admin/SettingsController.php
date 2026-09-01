<?php

declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Helpers\CsrfHelper;
use Slim\Psr7\Response;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class SettingsController
{
    private \Smarty $smarty;

    public function __construct(\Smarty $smarty)
    {
        $this->smarty = $smarty;
    }

    public function index(ServerRequestInterface $request): ResponseInterface
    {
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $this->smarty->assign('current_page', 'settings');

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('settings/index.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }
}
