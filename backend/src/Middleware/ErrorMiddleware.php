<?php

declare(strict_types=1);

namespace App\Middleware;

use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Slim\Psr7\Response;
use Throwable;

class ErrorMiddleware implements MiddlewareInterface
{
    private bool $displayErrorDetails;

    public function __construct(bool $displayErrorDetails = false)
    {
        $this->displayErrorDetails = $displayErrorDetails;
    }

    public function process(ServerRequestInterface $request, RequestHandlerInterface $handler): ResponseInterface
    {
        try {
            return $handler->handle($request);
        } catch (Throwable $e) {
            return $this->handleException($e);
        }
    }

    private function handleException(Throwable $e): ResponseInterface
    {
        $statusCode = 500;
        $message = 'Internal Server Error';

        if ($e instanceof \Slim\Exception\HttpException) {
            $statusCode = $e->getCode();
            $message = $e->getMessage();
        }

        $body = [
            'success' => false,
            'data' => null,
            'message' => $this->displayErrorDetails ? $e->getMessage() : $message,
            'errors' => $this->displayErrorDetails ? [
                'exception' => get_class($e),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ] : [],
        ];

        $origin = $_SERVER['HTTP_ORIGIN'] ?? '*';
        $response = new Response($statusCode);
        $response->getBody()->write(json_encode($body, JSON_UNESCAPED_UNICODE));

        $this->logError($e);

        return $response
            ->withHeader('Content-Type', 'application/json')
            ->withHeader('Access-Control-Allow-Origin', $origin)
            ->withHeader('Access-Control-Allow-Headers', 'X-Requested-With, Content-Type, Accept, Origin, Authorization, Accept-Language, Cache-Control, Pragma')
            ->withHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS')
            ->withHeader('Access-Control-Allow-Credentials', 'true');
    }

    private function logError(Throwable $e): void
    {
        $logDir = __DIR__ . '/../../storage/logs';
        if (!is_dir($logDir)) {
            mkdir($logDir, 0755, true);
        }

        $logFile = $logDir . '/error_' . date('Y-m-d') . '.log';
        $method = $_SERVER['REQUEST_METHOD'] ?? 'CLI';
        $uri = $_SERVER['REQUEST_URI'] ?? '';
        $message = sprintf(
            "[%s] [%s %s] %s in %s on line %d\n",
            date('Y-m-d H:i:s'),
            $method,
            $uri,
            $e->getMessage(),
            $e->getFile(),
            $e->getLine()
        );

        file_put_contents($logFile, $message, FILE_APPEND | LOCK_EX);
    }
}
