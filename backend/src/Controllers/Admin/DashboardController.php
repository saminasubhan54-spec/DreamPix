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

class DashboardController
{
    private \Smarty $smarty;

    public function __construct(\Smarty $smarty)
    {
        $this->smarty = $smarty;
    }

    public function index(ServerRequestInterface $request): ResponseInterface
    {
        $db = new DatabaseService();
        $promptRepo = new PromptRepository($db);
        $categoryRepo = new CategoryRepository($db);
        $promptService = new PromptService($promptRepo);
        $categoryService = new CategoryService($categoryRepo);

        $totalUsers = $db->count('users');
        $totalPrompts = $promptService->total();
        $totalCategories = $categoryService->total();
        $publishedPrompts = $promptService->countByStatus('published');
        $draftPrompts = $promptService->countByStatus('draft');

        $pendingResults = $db->count('prompt_results', "status = 'pending'");

        $this->smarty->assign('total_users', $totalUsers);
        $this->smarty->assign('total_prompts', $totalPrompts);
        $this->smarty->assign('total_categories', $totalCategories);
        $this->smarty->assign('published_prompts', $publishedPrompts);
        $this->smarty->assign('draft_prompts', $draftPrompts);
        $this->smarty->assign('pending_results', $pendingResults);
        $this->smarty->assign('admin_name', $_SESSION['admin_name'] ?? 'Admin');
        $this->smarty->assign('csrf_token', CsrfHelper::getToken());
        $this->smarty->assign('current_page', 'dashboard');

        $response = new Response();
        $response->getBody()->write($this->smarty->fetch('dashboard/index.tpl'));
        return $response->withHeader('Content-Type', 'text/html');
    }
}
