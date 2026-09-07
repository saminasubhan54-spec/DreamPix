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

        $isAllowed = false;
        if (empty($origin)) {
            $isAllowed = true;
        } elseif (in_array('*', $originList, true) || in_array($origin, $originList, true)) {
            $isAllowed = true;
        } else {
            $isDev = ($_ENV['APP_ENV'] ?? 'development') === 'development';
            if ($isDev) {
                if (preg_match('#^(https?://(localhost|127\.0\.0\.1)(:\d+)?|capacitor://localhost|https?://localhost)$#i', $origin)) {
                    $isAllowed = true;
                }
            }
        }

        $requestedHeaders = $request->getHeaderLine('Access-Control-Request-Headers');
        $allowHeaders = !empty($requestedHeaders)
            ? $requestedHeaders
            : 'X-Requested-With, Content-Type, Accept, Origin, Authorization, Accept-Language, Cache-Control, Pragma';

        $corsHeaders = [
            'Access-Control-Allow-Origin' => !empty($origin) ? $origin : '*',
            'Access-Control-Allow-Headers' => $allowHeaders,
            'Access-Control-Allow-Methods' => 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
            'Access-Control-Allow-Credentials' => 'true',
            'Access-Control-Max-Age' => '86400',
        ];

        if ($request->getMethod() === 'OPTIONS') {
            $response = new \Slim\Psr7\Response(204);
            if ($isAllowed) {
                foreach ($corsHeaders as $header => $value) {
                    $response = $response->withHeader($header, $value);
                }
            }
            return $response;
        }

        $response = $handler->handle($request);
        if ($isAllowed) {
            foreach ($corsHeaders as $header => $value) {
                $response = $response->withHeader($header, $value);
            }
        }

        return $response;
    }
}
