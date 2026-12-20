<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\ResponseService;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Message\UploadedFileInterface;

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

        $apiKey = trim($_ENV['OPENAI_API_KEY'] ?? '');
        if ($apiKey === '') {
            return $this->responseService->error('Image analysis is not configured on this server.', 503);
        }

        $files = $request->getUploadedFiles();
        $image = $files['image'] ?? null;
        if (!$image instanceof UploadedFileInterface || $image->getError() !== UPLOAD_ERR_OK) {
            return $this->responseService->error('Please select a valid image to analyze.', 400);
        }

        $maxBytes = (int) ($_ENV['UPLOAD_MAX_SIZE'] ?? 5242880);
        if ($maxBytes <= 0) $maxBytes = 5242880;
        if (($image->getSize() ?? 0) > $maxBytes) {
            return $this->responseService->error('Image exceeds the maximum upload size.', 413);
        }

        $stream = $image->getStream();
        $stream->rewind();
        $imageBytes = $stream->getContents();
        if ($imageBytes === '') {
            return $this->responseService->error('The selected image is empty.', 400);
        }
        if (strlen($imageBytes) > $maxBytes) {
            return $this->responseService->error('Image exceeds the maximum upload size.', 413);
        }

        $mimeType = (new \finfo(FILEINFO_MIME_TYPE))->buffer($imageBytes);
        $mimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!in_array($mimeType, $mimeTypes, true)) {
            return $this->responseService->error('Only JPEG, PNG, and WebP images are supported.', 415);
        }

        if (!function_exists('curl_init')) {
            return $this->responseService->error('Image analysis is unavailable on this server.', 503);
        }

        $baseUrl = rtrim($_ENV['OPENAI_BASE_URL'] ?? 'https://api.openai.com/v1', '/');
        if (parse_url($baseUrl, PHP_URL_SCHEME) !== 'https') {
            return $this->responseService->error('Image analysis provider must use HTTPS.', 503);
        }

        $payload = [
            'model' => $_ENV['VISION_MODEL'] ?? 'gpt-4o-mini',
            'max_tokens' => 500,
            'messages' => [[
                'role' => 'user',
                'content' => [
                    [
                        'type' => 'text',
                        'text' => 'Describe this image as a detailed, useful text-to-image generation prompt. Focus on visible subjects, composition, setting, lighting, colors, mood, and visual style. Do not identify or guess the identity of people. Return only the prompt.',
                    ],
                    [
                        'type' => 'image_url',
                        'image_url' => [
                            'url' => 'data:' . $mimeType . ';base64,' . base64_encode($imageBytes),
                        ],
                    ],
                ],
            ]],
        ];

        $curl = curl_init($baseUrl . '/chat/completions');
        curl_setopt_array($curl, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_TIMEOUT => 45,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $apiKey,
                'Content-Type: application/json',
                'Accept: application/json',
            ],
            CURLOPT_POSTFIELDS => json_encode($payload),
        ]);
        $responseBody = curl_exec($curl);
        $statusCode = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $curlError = curl_error($curl);
        curl_close($curl);

        if ($responseBody === false || $statusCode < 200 || $statusCode >= 300) {
            error_log('Image-to-prompt provider request failed: ' . ($curlError ?: 'HTTP ' . $statusCode));
            return $this->responseService->error('Image analysis failed. Please try again later.', 502);
        }

        $decoded = json_decode($responseBody, true);
        $prompt = trim((string) ($decoded['choices'][0]['message']['content'] ?? ''));
        if ($prompt === '') {
            error_log('Image-to-prompt provider returned an empty prompt.');
            return $this->responseService->error('Image analysis returned no prompt. Please try again.', 502);
        }

        return $this->responseService->success(['prompt' => $prompt], 'Prompt generated successfully');
    }
}
