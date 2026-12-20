<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\DatabaseService;
use App\Repositories\UserRepository;
use App\Repositories\PromptRepository;
use App\Services\UserService;
use App\Services\PromptService;
use App\Services\ResponseService;
use App\Exceptions\ValidationException;
use App\Exceptions\AppException;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class UserApiController
{
    private UserService $userService;
    private PromptService $promptService;
    private ResponseService $response;

    public function __construct()
    {
        $db = new DatabaseService();
        $userRepo = new UserRepository($db);
        $promptRepo = new PromptRepository($db);
        $this->userService = new UserService($userRepo);
        $this->promptService = new PromptService($promptRepo);
        $this->response = new ResponseService();
    }

    public function getProfile(ServerRequestInterface $request): ResponseInterface
    {
        try {
            $userId = (int) $request->getAttribute('user_id');
            $user = $this->userService->getProfile($userId);
            return $this->response->success($user);
        } catch (AppException $e) {
            $code = $e->getCode() && $e->getCode() >= 400 && $e->getCode() <= 599 ? (int)$e->getCode() : 404;
            return $this->response->error($e->getMessage(), $code);
        } catch (\Throwable $e) {
            return $this->response->error('Unable to load your profile right now.', 500);
        }
    }

    public function updateProfile(ServerRequestInterface $request): ResponseInterface
    {
        try {
            $userId = (int) $request->getAttribute('user_id');
            $body = $request->getParsedBody() ?? [];

            $updateData = [];
            if (isset($body['name'])) $updateData['name'] = (string) $body['name'];
            if (isset($body['email'])) $updateData['email'] = (string) $body['email'];
            if (isset($body['bio'])) $updateData['bio'] = (string) $body['bio'];
            if (isset($body['avatar'])) $updateData['avatar'] = (string) $body['avatar'];

            $user = $this->userService->updateProfile($userId, $updateData);
            return $this->response->success($user, 'Profile updated successfully');
        } catch (ValidationException $e) {
            return $this->response->error($e->getMessage(), 400);
        } catch (AppException $e) {
            $code = $e->getCode() && $e->getCode() >= 400 && $e->getCode() <= 599 ? (int)$e->getCode() : 500;
            return $this->response->error($e->getMessage(), $code);
        } catch (\Throwable $e) {
            return $this->response->error('Unable to update your profile right now.', 500);
        }
    }

    public function deleteAccount(ServerRequestInterface $request): ResponseInterface
    {
        try {
            $userId = (int) $request->getAttribute('user_id');
            $this->userService->deleteAccount($userId);
            return $this->response->success(null, 'Account deleted successfully');
        } catch (AppException $e) {
            $code = $e->getCode() && $e->getCode() >= 400 && $e->getCode() <= 599 ? (int)$e->getCode() : 404;
            return $this->response->error($e->getMessage(), $code);
        } catch (\Throwable $e) {
            return $this->response->error('Unable to delete account. Please try again later.', 500);
        }
    }

    public function getPrompts(ServerRequestInterface $request): ResponseInterface
    {
        $userId = (int) $request->getAttribute('user_id');
        if (!$userId) {
            return $this->response->error('Unauthorized', 401);
        }

        $params = $request->getQueryParams();
        $status = $params['status'] ?? '';
        $page = (int) ($params['page'] ?? 1);
        $perPage = (int) ($params['per_page'] ?? 20);

        $result = $this->promptService->listByUser($userId, $status, $page, $perPage);

        return $this->response->paginated(
            $result['items'],
            $result['total'],
            $result['page'],
            $result['per_page']
        );
    }

    public function deletePrompt(ServerRequestInterface $request, $response, array $args): ResponseInterface
    {
        $userId = (int) $request->getAttribute('user_id');
        if (!$userId) {
            return $this->response->error('Unauthorized', 401);
        }

        $id = (int) ($args['id'] ?? 0);
        if (!$id) {
            return $this->response->error('Invalid prompt ID', 400);
        }

        $result = $this->promptService->deleteUserPrompt($id, $userId);

        if ($result['code'] !== 200) {
            return $this->response->error($result['message'], $result['code']);
        }

        return $this->response->success(null, $result['message']);
    }

    public function updatePrompt(ServerRequestInterface $request, $response, array $args): ResponseInterface
    {
        $userId = (int) $request->getAttribute('user_id');
        if (!$userId) {
            return $this->response->error('Unauthorized', 401);
        }

        $id = (int) ($args['id'] ?? 0);
        if (!$id) {
            return $this->response->error('Invalid prompt ID', 400);
        }

        $prompt = $this->promptService->find($id);
        if (!$prompt) {
            return $this->response->error('Prompt not found', 404);
        }

        if (empty($prompt['user_id']) || (int) $prompt['user_id'] !== $userId) {
            return $this->response->error('Forbidden: You do not own this prompt', 403);
        }

        $data = json_decode((string) $request->getBody(), true);
        if (!$data) {
            $data = $request->getParsedBody() ?? [];
        }

        $errors = [];
        if (isset($data['title']) && trim($data['title']) === '') {
            $errors['title'] = 'Title cannot be empty';
        }
        if (isset($data['prompt_body']) && trim($data['prompt_body']) === '') {
            $errors['prompt_body'] = 'Prompt body cannot be empty';
        }

        if (!empty($errors)) {
            return $this->response->error('Validation failed', 422, $errors);
        }

        $updateData = [];
        if (isset($data['title'])) $updateData['title'] = trim($data['title']);
        if (isset($data['prompt_body'])) $updateData['prompt_body'] = trim($data['prompt_body']);
        if (array_key_exists('negative_prompt', $data)) $updateData['negative_prompt'] = trim((string)$data['negative_prompt']);
        if (isset($data['category_id'])) $updateData['category_id'] = (int) $data['category_id'];
        if (array_key_exists('tags', $data)) $updateData['tags'] = trim((string)$data['tags']);
        if (isset($data['input_requirement'])) $updateData['input_requirement'] = $data['input_requirement'];
        if (array_key_exists('best_models', $data)) $updateData['best_models'] = trim((string)$data['best_models']);
        if (isset($data['difficulty'])) $updateData['difficulty'] = $data['difficulty'];

        if (array_key_exists('image_url', $data)) {
            $updateData['image_url'] = \App\Helpers\ImageUploadHelper::processImageUrl($data['image_url']);
        }

        $updateData['status'] = 'pending';
        $updateData['updated_at'] = date('Y-m-d H:i:s');

        $this->promptService->update($id, $updateData);

        $updatedPrompt = $this->promptService->find($id);

        return $this->response->success($updatedPrompt, 'Prompt updated successfully');
    }
}
