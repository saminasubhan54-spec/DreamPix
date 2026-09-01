<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\CategoryService;
use App\Services\ResponseService;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Slim\Psr7\Response;

class CategoryApiController
{
    private CategoryService $categoryService;
    private ResponseService $responseService;

    public function __construct(CategoryService $categoryService, ResponseService $responseService)
    {
        $this->categoryService = $categoryService;
        $this->responseService = $responseService;
    }

    public function index(ServerRequestInterface $request): ResponseInterface
    {
        $params = $request->getQueryParams();
        $page = (int) ($params['page'] ?? 1);
        $perPage = (int) ($params['per_page'] ?? 20);

        $result = $this->categoryService->list('', 'active', $page, $perPage);

        return $this->responseService->paginated(
            $result['items'],
            $result['total'],
            $result['page'],
            $result['per_page']
        );
    }

    public function show(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $id = (int) ($args['id'] ?? 0);
        $category = $this->categoryService->find($id);

        if (!$category) {
            return $this->responseService->error('Category not found', 404);
        }

        return $this->responseService->success($category);
    }
}
