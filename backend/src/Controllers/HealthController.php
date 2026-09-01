<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\ResponseService;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class HealthController
{
    private ResponseService $responseService;

    public function __construct(ResponseService $responseService)
    {
        $this->responseService = $responseService;
    }

    public function check(ServerRequestInterface $request): ResponseInterface
    {
        return $this->responseService->success(['status' => 'ok']);
    }
}
