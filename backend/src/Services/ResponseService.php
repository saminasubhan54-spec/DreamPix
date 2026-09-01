<?php

declare(strict_types=1);

namespace App\Services;

use Psr\Http\Message\ResponseInterface;
use Slim\Psr7\Factory\ResponseFactory;
use Slim\Psr7\Response;

class ResponseService
{
    private ResponseFactory $responseFactory;

    public function __construct()
    {
        $this->responseFactory = new ResponseFactory();
    }

    public function success(array|object|null $data = null, ?string $message = null, int $statusCode = 200): ResponseInterface
    {
        $body = [
            'success' => true,
            'data' => $data,
            'message' => $message,
        ];

        return $this->jsonResponse($body, $statusCode);
    }

    public function error(string $message, int|null $statusCode = 400, array $errors = []): ResponseInterface
    {
        $code = ($statusCode && $statusCode >= 100 && $statusCode <= 599) ? $statusCode : 400;
        $body = [
            'success' => false,
            'data' => null,
            'message' => $message,
            'errors' => $errors,
        ];

        return $this->jsonResponse($body, $code);
    }

    public function paginated(array $data, int $total, int $page, int $perPage, ?string $message = null): ResponseInterface
    {
        $body = [
            'success' => true,
            'data' => [
                'items' => $data,
                'pagination' => [
                    'total' => $total,
                    'page' => $page,
                    'per_page' => $perPage,
                    'total_pages' => (int) ceil($total / $perPage),
                ],
            ],
            'message' => $message,
        ];

        return $this->jsonResponse($body, 200);
    }

    private function jsonResponse(array $body, int $statusCode): ResponseInterface
    {
        $response = $this->responseFactory->createResponse($statusCode);
        $response->getBody()->write(json_encode($body, JSON_UNESCAPED_UNICODE));

        return $response->withHeader('Content-Type', 'application/json');
    }
}
