<?php

declare(strict_types=1);

namespace App\Routes;

use App\Controllers\HealthController;
use App\Controllers\CategoryApiController;
use App\Controllers\PromptApiController;
use App\Controllers\ResultApiController;
use App\Controllers\SubmissionApiController;
use App\Controllers\ImageToPromptController;
use App\Controllers\AiVideoController;
use App\Controllers\AuthApiController;
use App\Controllers\UserApiController;
use App\Middleware\UserAuthMiddleware;
use Slim\App;

class ApiRoutes
{
    public static function register(App $app): void
    {
        $app->get('/api/v1/health', [HealthController::class, 'check']);

        // Auth routes
        $app->post('/api/v1/auth/register', [AuthApiController::class, 'register']);
        $app->post('/api/v1/auth/login', [AuthApiController::class, 'login']);
        $app->get('/api/v1/auth/me', [AuthApiController::class, 'me'])->add(new UserAuthMiddleware());

        // User profile and user prompts routes
        $app->get('/api/v1/user/profile', [UserApiController::class, 'getProfile'])->add(new UserAuthMiddleware());
        $app->put('/api/v1/user/profile', [UserApiController::class, 'updateProfile'])->add(new UserAuthMiddleware());
        $app->post('/api/v1/user/profile', [UserApiController::class, 'updateProfile'])->add(new UserAuthMiddleware());
        $app->delete('/api/v1/user/account', [UserApiController::class, 'deleteAccount'])->add(new UserAuthMiddleware());
        $app->get('/api/v1/user/prompts', [UserApiController::class, 'getPrompts'])->add(new UserAuthMiddleware());
        $app->post('/api/v1/user/prompts', [SubmissionApiController::class, 'store'])->add(new UserAuthMiddleware());
        $app->put('/api/v1/user/prompts/{id}', [UserApiController::class, 'updatePrompt'])->add(new UserAuthMiddleware());
        $app->post('/api/v1/user/prompts/{id}', [UserApiController::class, 'updatePrompt'])->add(new UserAuthMiddleware());
        $app->patch('/api/v1/user/prompts/{id}', [UserApiController::class, 'updatePrompt'])->add(new UserAuthMiddleware());
        $app->delete('/api/v1/user/prompts/{id}', [UserApiController::class, 'deletePrompt'])->add(new UserAuthMiddleware());

        // Categories
        $app->get('/api/v1/categories', [CategoryApiController::class, 'index']);
        $app->get('/api/v1/categories/{id}', [CategoryApiController::class, 'show']);

        // Prompts
        $app->get('/api/v1/prompts', [PromptApiController::class, 'index']);
        $app->get('/api/v1/prompts/search', [PromptApiController::class, 'search']);
        $app->get('/api/v1/prompts/trending', [PromptApiController::class, 'trending']);
        $app->get('/api/v1/prompts/{id:[0-9]+}', [PromptApiController::class, 'show']);
        $app->put('/api/v1/prompts/{id:[0-9]+}', [UserApiController::class, 'updatePrompt'])->add(new UserAuthMiddleware());
        $app->post('/api/v1/prompts/{id:[0-9]+}', [UserApiController::class, 'updatePrompt'])->add(new UserAuthMiddleware());
        $app->patch('/api/v1/prompts/{id:[0-9]+}', [UserApiController::class, 'updatePrompt'])->add(new UserAuthMiddleware());
        $app->delete('/api/v1/prompts/{id:[0-9]+}', [UserApiController::class, 'deletePrompt'])->add(new UserAuthMiddleware());
        $app->get('/api/v1/trending', [PromptApiController::class, 'trending']);
        $app->post('/api/v1/prompts/{id:[0-9]+}/favourite', [PromptApiController::class, 'favourite']);
        $app->delete('/api/v1/prompts/{id:[0-9]+}/favourite', [PromptApiController::class, 'unfavourite']);
        $app->post('/api/v1/prompts/{id:[0-9]+}/copy', [PromptApiController::class, 'copy']);

        // Results
        $app->get('/api/v1/prompts/{id}/results', [ResultApiController::class, 'getByPromptId']);
        $app->get('/api/v1/prompts/{id}/results/', [ResultApiController::class, 'getByPromptId']);
        $app->post('/api/v1/results', [ResultApiController::class, 'store']);
        $app->post('/api/v1/results/', [ResultApiController::class, 'store']);
        $app->post('/api/v1/results/{id}/upvote', [ResultApiController::class, 'upvote']);
        $app->post('/api/v1/results/{id}/upvote/', [ResultApiController::class, 'upvote']);
        $app->post('/api/v1/results/{id}/report', [ResultApiController::class, 'report']);
        $app->post('/api/v1/results/{id}/report/', [ResultApiController::class, 'report']);
        $app->get('/api/v1/admin/results', [ResultApiController::class, 'adminList']);
        $app->get('/api/v1/admin/results/', [ResultApiController::class, 'adminList']);
        $app->post('/api/v1/admin/results/{id}/approve', [ResultApiController::class, 'adminApprove']);
        $app->post('/api/v1/admin/results/{id}/reject', [ResultApiController::class, 'adminReject']);
        $app->delete('/api/v1/admin/results/{id}', [ResultApiController::class, 'adminDelete']);

        // Submissions
        $app->post('/api/v1/submissions', [SubmissionApiController::class, 'store'])->add(new UserAuthMiddleware());

        // Image to Prompt
        $app->post('/api/v1/image-to-prompt', [ImageToPromptController::class, 'generate'])->add(new UserAuthMiddleware());

        // AI video generation (Pollinations proxy)
        $app->post('/api/v1/ai-video', [AiVideoController::class, 'generate']);
        $app->get('/api/v1/ai-video/{id}/file', [AiVideoController::class, 'file']);
        $app->get('/api/v1/ai-video/{id}', [AiVideoController::class, 'status']);
    }
}
