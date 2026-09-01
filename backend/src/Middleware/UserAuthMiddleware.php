<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Services\DatabaseService;
use App\Repositories\UserRepository;
use App\Services\UserService;
use App\Services\ResponseService;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface;

class UserAuthMiddleware implements MiddlewareInterface
{
    private UserService $userService;
    private ResponseService $responseService;

    public function __construct(?UserService $userService = null, ?ResponseService $responseService = null)
    {
        $db = new DatabaseService();
        $userRepo = new UserRepository($db);
        $this->userService = $userService ?? new UserService($userRepo);
        $this->responseService = $responseService ?? new ResponseService();
    }

    public function process(ServerRequestInterface $request, RequestHandlerInterface $handler): ResponseInterface
    {
        $authHeader = $request->getHeaderLine('Authorization');
        $token = null;

        if (!empty($authHeader) && preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            $token = trim($matches[1]);
        } else {
            $queryParams = $request->getQueryParams();
            $token = $queryParams['token'] ?? null;
        }

        if (empty($token)) {
            return $this->responseService->error('Unauthorized: Missing token', null, 401);
        }

        $userId = $this->userService->verifyToken($token);
        if ($userId === null) {
            return $this->responseService->error('Unauthorized: Invalid or expired token', null, 401);
        }

        $request = $request->withAttribute('user_id', $userId);
        return $handler->handle($request);
    }
}
