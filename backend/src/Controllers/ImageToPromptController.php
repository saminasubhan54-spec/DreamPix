<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\ResponseService;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

class ImageToPromptController
{
    private ResponseService $responseService;

    public function __construct(ResponseService $responseService)
    {
        $this->responseService = $responseService;
    }

    public function generate(ServerRequestInterface $request): ResponseInterface
    {
        $contentType = $request->getHeaderLine('Content-Type');

        if (strpos($contentType, 'multipart/form-data') === false) {
            return $this->responseService->error('Invalid content type', 400);
        }

        return $this->responseService->error(
            'Image-to-prompt service is not configured. Please contact administrator.',
            501
        );
    }
}
