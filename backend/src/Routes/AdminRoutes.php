<?php

declare(strict_types=1);

namespace App\Routes;

use App\Controllers\Admin\DashboardController;
use App\Controllers\Admin\LoginController;
use App\Controllers\Admin\CategoryController;
use App\Controllers\Admin\PromptController;
use App\Controllers\Admin\UserPromptController;
use App\Controllers\Admin\ResultApprovalController;
use App\Controllers\Admin\UserController;
use App\Controllers\Admin\SettingsController;
use App\Middleware\AdminAuthMiddleware;
use Slim\App;

class AdminRoutes
{
    public static function register(App $app): void
    {
        $app->group('/admin', function ($group) {
            $group->get('', function ($request, $response) {
                if (session_status() === PHP_SESSION_NONE) {
                    session_start();
                }
                $target = !empty($_SESSION['admin_id']) ? '/admin/dashboard' : '/admin/login';
                return $response->withStatus(302)->withHeader('Location', $target);
            });
            $group->get('/', function ($request, $response) {
                if (session_status() === PHP_SESSION_NONE) {
                    session_start();
                }
                $target = !empty($_SESSION['admin_id']) ? '/admin/dashboard' : '/admin/login';
                return $response->withStatus(302)->withHeader('Location', $target);
            });
            $group->get('/login', [LoginController::class, 'showLogin']);
            $group->post('/login', [LoginController::class, 'login']);
            $group->get('/logout', [LoginController::class, 'logout']);
        });

        $app->group('/admin', function ($group) {
            $group->get('/dashboard', [DashboardController::class, 'index']);

            $group->get('/prompts', [PromptController::class, 'index']);
            $group->get('/prompts/create', [PromptController::class, 'create']);
            $group->post('/prompts', [PromptController::class, 'store']);
            $group->get('/prompts/{id}', [PromptController::class, 'show']);
            $group->get('/prompts/{id}/edit', [PromptController::class, 'edit']);
            $group->post('/prompts/{id}/update', [PromptController::class, 'update']);
            $group->post('/prompts/{id}/delete', [PromptController::class, 'delete']);
            $group->post('/prompts/{id}/publish', [PromptController::class, 'publish']);
            $group->post('/prompts/{id}/unpublish', [PromptController::class, 'unpublish']);
            $group->post('/prompts/{id}/archive', [PromptController::class, 'archive']);
            $group->post('/prompts/{id}/image', [PromptController::class, 'updateImage']);

            // User Submitted Prompts moderation routes
            $group->get('/user-prompts', [UserPromptController::class, 'index']);
            $group->get('/user-prompts/{id}', [UserPromptController::class, 'show']);
            $group->post('/user-prompts/{id}/approve', [UserPromptController::class, 'approve']);
            $group->post('/user-prompts/{id}/reject', [UserPromptController::class, 'reject']);
            $group->post('/user-prompts/{id}/delete', [UserPromptController::class, 'delete']);

            // User Uploaded Results moderation routes
            $group->get('/results', [ResultApprovalController::class, 'index']);
            $group->get('/results/{id}', [ResultApprovalController::class, 'show']);
            $group->post('/results/{id}/approve', [ResultApprovalController::class, 'approve']);
            $group->post('/results/{id}/reject', [ResultApprovalController::class, 'reject']);
            $group->post('/results/{id}/delete', [ResultApprovalController::class, 'delete']);

            $group->get('/categories', [CategoryController::class, 'index']);
            $group->get('/categories/create', [CategoryController::class, 'create']);
            $group->post('/categories', [CategoryController::class, 'store']);
            $group->get('/categories/{id}/edit', [CategoryController::class, 'edit']);
            $group->post('/categories/{id}/update', [CategoryController::class, 'update']);
            $group->post('/categories/{id}/delete', [CategoryController::class, 'delete']);
            $group->post('/categories/{id}/toggle-status', [CategoryController::class, 'toggleStatus']);

            $group->get('/users', [UserController::class, 'index']);
            $group->get('/users/create', [UserController::class, 'create']);
            $group->post('/users', [UserController::class, 'store']);
            $group->get('/users/{id}/edit', [UserController::class, 'edit']);
            $group->post('/users/{id}/update', [UserController::class, 'update']);
            $group->post('/users/{id}/delete', [UserController::class, 'delete']);
            $group->post('/users/{id}/toggle-status', [UserController::class, 'toggleStatus']);

            $group->get('/settings', [SettingsController::class, 'index']);
        })->add(new AdminAuthMiddleware());
    }
}
