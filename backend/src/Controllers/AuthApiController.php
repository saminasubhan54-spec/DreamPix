<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\DatabaseService;
use App\Repositories\UserRepository;
use App\Services\UserService;
use App\Services\ResponseService;
use App\Exceptions\ValidationException;
use App\Exceptions\AppException;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class AuthApiController
{
    private UserService $userService;
    private ResponseService $response;

    public function __construct()
    {
        $db = new DatabaseService();
        $userRepo = new UserRepository($db);
        $this->userService = new UserService($userRepo);
        $this->response = new ResponseService();
    }

    public function register(ServerRequestInterface $request): ResponseInterface
    {
        try {
            $body = $request->getParsedBody() ?? [];
            $name = $body['name'] ?? '';
            $email = $body['email'] ?? '';
            $password = $body['password'] ?? '';
            $bio = $body['bio'] ?? null;

            $result = $this->userService->register($name, $email, $password, $bio);
            return $this->response->success($result, 'Registration successful', 201);
        } catch (ValidationException $e) {
            return $this->response->error($e->getMessage(), 400, $e->getErrors());
        } catch (AppException $e) {
            $code = $e->getCode() && $e->getCode() >= 400 && $e->getCode() <= 599 ? (int)$e->getCode() : 500;
            return $this->response->error($e->getMessage(), $code, $e->getErrors());
        } catch (\Throwable $e) {
            return $this->response->error('Unable to register right now. Please try again later.', 500);
        }
    }

    public function login(ServerRequestInterface $request): ResponseInterface
    {
        try {
            $body = $request->getParsedBody() ?? [];
            $email = $body['email'] ?? '';
            $password = $body['password'] ?? '';

            $result = $this->userService->login($email, $password);
            return $this->response->success($result, 'Login successful');
        } catch (ValidationException $e) {
            return $this->response->error($e->getMessage(), 400, $e->getErrors());
        } catch (AppException $e) {
            $code = $e->getCode() && $e->getCode() >= 400 && $e->getCode() <= 599 ? (int)$e->getCode() : 500;
            return $this->response->error($e->getMessage(), $code, $e->getErrors());
        } catch (\Throwable $e) {
            return $this->response->error('Unable to log in right now. Please try again later.', 500);
        }
    }

    public function me(ServerRequestInterface $request): ResponseInterface
    {
        try {
            $userId = (int) $request->getAttribute('user_id');
            $user = $this->userService->getProfile($userId);
            return $this->response->success(['user' => $user]);
        } catch (AppException $e) {
            $code = $e->getCode() && $e->getCode() >= 400 && $e->getCode() <= 599 ? (int)$e->getCode() : 404;
            return $this->response->error($e->getMessage(), $code);
        } catch (\Throwable $e) {
            return $this->response->error($e->getMessage(), 500);
        }
    }
}
