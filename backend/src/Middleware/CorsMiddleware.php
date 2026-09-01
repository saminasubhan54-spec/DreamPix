<?php

declare(strict_types=1);

namespace App\Middleware;

use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface;

class CorsMiddleware implements MiddlewareInterface
{
    public function process(ServerRequestInterface $request, RequestHandlerInterface $handler): ResponseInterface
    {
        $allowedOrigins = $_ENV['CORS_ALLOWED_ORIGINS'] ?? 'http://localhost:5173';
        $origin = $request->getHeaderLine('Origin');

        $originList = array_map('trim', explode(',', $allowedOrigins));

        $corsHeaders = [
            'Access-Control-Allow-Origin' => $origin,
            'Access-Control-Allow-Headers' => 'X-Requested-With, Content-Type, Accept, Origin, Authorization',
            'Access-Control-Allow-Methods' => 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
            'Access-Control-Allow-Credentials' => 'true',
            'Access-Control-Max-Age' => '86400',
        ];

        if ($request->getMethod() === 'OPTIONS') {
            $response = new \Slim\Psr7\Response(204);
            if (in_array($origin, $originList)) {
                foreach ($corsHeaders as $header => $value) {
                    $response = $response->withHeader($header, $value);
                }
            }
            return $response;
        }

        if (in_array($origin, $originList)) {
            $response = $handler->handle($request);
            foreach ($corsHeaders as $header => $value) {
                $response = $response->withHeader($header, $value);
            }
            return $response;
        }

        return $handler->handle($request);
    }
}
