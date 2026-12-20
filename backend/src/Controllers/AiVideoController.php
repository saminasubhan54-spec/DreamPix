<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\ResponseService;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Slim\Psr7\Response;
use Slim\Psr7\Stream;

/**
 * AI video generation proxy.
 *
 * Uses the Pollinations video API. Requires POLLINATIONS_API_KEY in backend/.env.
 * Without the key every request answers 501 "not configured" (same contract as
 * ImageToPromptController) so the app keeps working before a key is added.
 */
class AiVideoController
{
    private const API_BASE = 'https://gen.pollinations.ai';
    private const DEFAULT_MODEL = 'lightricks/ltx-2.5-fast';
    private const MODELS = [
        'lightricks/ltx-2.5-fast',
        'alibaba/wan-2.2-fast',
        'bytedance/seedance-2.0-mini',
        'kandinskylab/kandinsky-6.0-lite',
        'google/veo-3.1-fast',
        'kwaivgi/kling-v4.0-flash',
    ];
    private const DURATIONS = [4, 5, 6, 8];
    private const THROTTLE_SECONDS = 20;
    private const GENERATION_TIMEOUT = 120;
    private const JOB_ID_PATTERN = '/^[A-Za-z0-9._-]{1,128}$/';
    private const MAX_JOBS = 300;

    private ResponseService $responseService;

    public function __construct(ResponseService $responseService)
    {
        $this->responseService = $responseService;
    }

    /**
     * POST /api/v1/ai-video  { prompt, model, duration }
     */
    public function generate(ServerRequestInterface $request): ResponseInterface
    {
        $apiKey = $this->apiKey();
        if ($apiKey === null) {
            return $this->responseService->error(
                'AI video service is not configured. Please contact administrator.',
                501
            );
        }

        $body = $request->getParsedBody();
        $body = is_array($body) ? $body : [];

        $prompt = trim((string) ($body['prompt'] ?? ''));
        $model = (string) ($body['model'] ?? self::DEFAULT_MODEL);
        $duration = (int) ($body['duration'] ?? 4);

        if (mb_strlen($prompt) < 3) {
            return $this->responseService->error('Please describe the video you want to create.', 400);
        }

        if (mb_strlen($prompt) > 600) {
            return $this->responseService->error('Prompt is too long. Please use 600 characters or fewer.', 400);
        }

        if (!in_array($model, self::MODELS, true)) {
            $model = self::DEFAULT_MODEL;
        }

        if (!in_array($duration, self::DURATIONS, true)) {
            $duration = 4;
        }

        $throttled = $this->throttleResponse($request);
        if ($throttled !== null) {
            return $throttled;
        }

        $url = self::API_BASE . '/video/' . rawurlencode($prompt)
            . '?model=' . rawurlencode($model) . '&duration=' . $duration;

        $http = $this->httpRequest($url, [
            'Authorization: Bearer ' . $apiKey,
            'Prefer: respond-async',
        ], self::GENERATION_TIMEOUT);

        if ($http === null) {
            return $this->responseService->error(
                'AI video service is unreachable right now. Please try again later.',
                502
            );
        }

        // 200 + binary body: the video was ready immediately (cached or fast model).
        if ($http['status'] === 200 && !$this->looksLikeJson($http)) {
            $jobId = $this->newId();
            if (!$this->storeVideo($jobId, $http['body'])) {
                return $this->responseService->error('Generated video could not be stored. Please try again.', 500);
            }
            $this->saveJob($jobId, ['status' => 'done', 'created_at' => time()]);

            return $this->responseService->success(['job_id' => $jobId, 'status' => 'done']);
        }

        // 202: long running job, poll GET /api/v1/ai-video/{id} until it finishes.
        if ($http['status'] === 202) {
            $payload = json_decode($http['body'], true);
            $jobId = is_array($payload) ? trim((string) ($payload['id'] ?? '')) : '';

            if ($jobId === '' || !preg_match(self::JOB_ID_PATTERN, $jobId)) {
                return $this->responseService->error('AI video service returned an invalid job. Please try again.', 502);
            }

            $this->saveJob($jobId, ['status' => 'pending', 'created_at' => time()]);

            return $this->responseService->success(['job_id' => $jobId, 'status' => 'pending'], null, 202);
        }

        return $this->upstreamError($http['status'], $http['body']);
    }

    /**
     * GET /api/v1/ai-video/{id}
     */
    public function status(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $apiKey = $this->apiKey();
        if ($apiKey === null) {
            return $this->responseService->error(
                'AI video service is not configured. Please contact administrator.',
                501
            );
        }

        $jobId = trim((string) ($args['id'] ?? ''));
        if ($jobId === '' || !preg_match(self::JOB_ID_PATTERN, $jobId)) {
            return $this->responseService->error('Invalid video job id.', 400);
        }

        $job = $this->loadJob($jobId);
        if ($job === null) {
            return $this->responseService->error('Video job not found or expired.', 404);
        }

        $jobStatus = (string) ($job['status'] ?? 'pending');
        if ($jobStatus === 'done') {
            return $this->responseService->success(['job_id' => $jobId, 'status' => 'done']);
        }
        if ($jobStatus === 'failed') {
            return $this->responseService->success([
                'job_id' => $jobId,
                'status' => 'failed',
                'message' => (string) ($job['message'] ?? 'Video generation failed.'),
            ]);
        }

        $http = $this->httpRequest(
            self::API_BASE . '/v1/jobs/' . rawurlencode($jobId),
            ['Authorization: Bearer ' . $apiKey],
            30
        );

        if ($http === null) {
            return $this->responseService->error('AI video service is unreachable right now. Please try again later.', 502);
        }

        if ($http['status'] === 404) {
            $this->saveJob($jobId, [
                'status' => 'failed',
                'created_at' => (int) ($job['created_at'] ?? time()),
                'message' => 'Video job expired. Please generate a new one.',
            ]);

            return $this->responseService->success([
                'job_id' => $jobId,
                'status' => 'failed',
                'message' => 'Video job expired. Please generate a new one.',
            ]);
        }

        if ($http['status'] !== 200) {
            return $this->upstreamError($http['status'], $http['body']);
        }

        $payload = json_decode($http['body'], true);
        if (!is_array($payload)) {
            return $this->responseService->error('AI video service returned an invalid response.', 502);
        }

        $remoteStatus = strtolower((string) ($payload['status'] ?? 'pending'));

        if ($remoteStatus === 'succeeded' || $remoteStatus === 'completed') {
            $resultUrl = (string) ($payload['result_url'] ?? $payload['result'] ?? $payload['url'] ?? '');
            if ($resultUrl === '') {
                return $this->responseService->error('AI video service finished without a result. Please try again.', 502);
            }

            $video = $this->httpRequest($resultUrl, [], self::GENERATION_TIMEOUT);
            if ($video === null || $video['status'] !== 200 || $video['body'] === '') {
                return $this->responseService->error('Generated video could not be downloaded. Please try again.', 502);
            }

            if (!$this->storeVideo($jobId, $video['body'])) {
                return $this->responseService->error('Generated video could not be stored. Please try again.', 500);
            }

            $this->saveJob($jobId, [
                'status' => 'done',
                'created_at' => (int) ($job['created_at'] ?? time()),
            ]);

            return $this->responseService->success(['job_id' => $jobId, 'status' => 'done']);
        }

        if ($remoteStatus === 'failed' || $remoteStatus === 'error') {
            $message = (string) ($payload['error'] ?? $payload['message'] ?? 'Video generation failed.');
            $this->saveJob($jobId, [
                'status' => 'failed',
                'created_at' => (int) ($job['created_at'] ?? time()),
                'message' => $message,
            ]);

            return $this->responseService->success([
                'job_id' => $jobId,
                'status' => 'failed',
                'message' => $message,
            ]);
        }

        return $this->responseService->success(['job_id' => $jobId, 'status' => 'pending']);
    }

    /**
     * GET /api/v1/ai-video/{id}/file[?download=1]
     * Serves the stored MP4 (the file lives outside public/, so it is never
     * directly reachable and always goes through this route).
     */
    public function file(ServerRequestInterface $request, Response $response, array $args): ResponseInterface
    {
        $jobId = trim((string) ($args['id'] ?? ''));
        if ($jobId === '' || !preg_match(self::JOB_ID_PATTERN, $jobId)) {
            return $this->responseService->error('Invalid video job id.', 400);
        }

        $path = $this->videoPath($jobId);
        if (!is_file($path)) {
            return $this->responseService->error('Video not found or expired.', 404);
        }

        $handle = fopen($path, 'rb');
        if ($handle === false) {
            return $this->responseService->error('Video could not be read.', 500);
        }

        $params = $request->getQueryParams();
        $download = isset($params['download']);

        $stream = new Stream($handle);
        $response = $response
            ->withHeader('Content-Type', 'video/mp4')
            ->withHeader('Content-Length', (string) $stream->getSize())
            ->withHeader('Cache-Control', 'private, max-age=3600')
            ->withBody($stream);

        if ($download) {
            $response = $response->withHeader(
                'Content-Disposition',
                'attachment; filename="prompteo-ai-video-' . $jobId . '.mp4"'
            );
        }

        return $response;
    }

    private function apiKey(): ?string
    {
        $key = $_ENV['POLLINATIONS_API_KEY'] ?? getenv('POLLINATIONS_API_KEY');
        if (!is_string($key)) {
            return null;
        }
        $key = trim($key);

        return $key === '' ? null : $key;
    }

    private function upstreamError(int $status, string $body): ResponseInterface
    {
        $message = 'AI video generation failed. Please try again.';
        $code = ($status >= 400 && $status <= 599) ? $status : 502;

        if ($status === 402) {
            $message = 'AI video service is out of credit. Please contact administrator.';
            $code = 503;
        } elseif ($status === 429) {
            $message = 'The AI video service is busy right now. Please wait a moment and try again.';
            $code = 429;
        } elseif ($status === 401 || $status === 403) {
            $message = 'AI video service rejected the request. Please contact administrator.';
            $code = 502;
        } else {
            $payload = json_decode($body, true);
            if (is_array($payload)) {
                $upstream = (string) ($payload['error']['message'] ?? $payload['error'] ?? $payload['message'] ?? '');
                if ($upstream !== '') {
                    $message = mb_substr($upstream, 0, 300);
                }
            }
        }

        return $this->responseService->error($message, $code);
    }

    private function looksLikeJson(array $http): bool
    {
        if (stripos((string) $http['content_type'], 'json') !== false) {
            return true;
        }

        $first = ltrim((string) $http['body']);

        return $first !== '' && ($first[0] === '{' || $first[0] === '[');
    }

    private function httpRequest(string $url, array $headers, int $timeout): ?array
    {
        $ch = curl_init();
        if ($ch === false) {
            return null;
        }

        curl_setopt_array($ch, [
            CURLOPT_URL => $url,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 3,
            CURLOPT_CONNECTTIMEOUT => 15,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_USERAGENT => 'PromptDeck/1.0',
        ]);

        $body = curl_exec($ch);
        if ($body === false) {
            curl_close($ch);

            return null;
        }

        $result = [
            'status' => (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE),
            'content_type' => (string) curl_getinfo($ch, CURLINFO_CONTENT_TYPE),
            'body' => (string) $body,
        ];
        curl_close($ch);

        return $result;
    }

    private function throttleResponse(ServerRequestInterface $request): ?ResponseInterface
    {
        $file = $this->storageDir() . '/throttle.json';
        $now = time();
        $ip = $this->clientIp($request);

        $data = [];
        if (is_file($file)) {
            $decoded = json_decode((string) file_get_contents($file), true);
            if (is_array($decoded)) {
                $data = $decoded;
            }
        }

        foreach ($data as $key => $last) {
            if ($now - (int) $last > 3600) {
                unset($data[$key]);
            }
        }

        $last = (int) ($data[$ip] ?? 0);
        if ($now - $last < self::THROTTLE_SECONDS) {
            $wait = self::THROTTLE_SECONDS - ($now - $last);

            return $this->responseService->error(
                'Please wait ' . $wait . ' seconds before generating another video.',
                429
            );
        }

        $data[$ip] = $now;
        file_put_contents($file, json_encode($data), LOCK_EX);

        return null;
    }

    private function clientIp(ServerRequestInterface $request): string
    {
        $forwarded = (string) $request->getHeaderLine('X-Forwarded-For');
        if ($forwarded !== '') {
            $first = trim(explode(',', $forwarded)[0]);
            if ($first !== '') {
                return $first;
            }
        }

        $serverParams = $request->getServerParams();
        $remote = (string) ($serverParams['REMOTE_ADDR'] ?? '');

        return $remote !== '' ? $remote : 'unknown';
    }

    private function newId(): string
    {
        return bin2hex(random_bytes(8));
    }

    private function storageDir(): string
    {
        $dir = dirname(__DIR__, 2) . '/storage/ai-video';
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        return $dir;
    }

    private function videoPath(string $jobId): string
    {
        return $this->storageDir() . '/' . $jobId . '.mp4';
    }

    private function storeVideo(string $jobId, string $binary): bool
    {
        if (!preg_match(self::JOB_ID_PATTERN, $jobId) || $binary === '') {
            return false;
        }

        return file_put_contents($this->videoPath($jobId), $binary, LOCK_EX) !== false;
    }

    private function jobsFile(): string
    {
        return $this->storageDir() . '/jobs.json';
    }

    private function loadJob(string $jobId): ?array
    {
        $jobs = $this->readJobs();
        $job = $jobs[$jobId] ?? null;

        return is_array($job) ? $job : null;
    }

    private function saveJob(string $jobId, array $record): void
    {
        $jobs = $this->readJobs();
        $jobs[$jobId] = $record;

        if (count($jobs) > self::MAX_JOBS) {
            uasort($jobs, static function (array $a, array $b): int {
                return ((int) ($a['created_at'] ?? 0)) <=> ((int) ($b['created_at'] ?? 0));
            });
            $jobs = array_slice($jobs, -self::MAX_JOBS, null, true);
        }

        file_put_contents($this->jobsFile(), json_encode($jobs), LOCK_EX);
    }

    private function readJobs(): array
    {
        $file = $this->jobsFile();
        if (!is_file($file)) {
            return [];
        }

        $decoded = json_decode((string) file_get_contents($file), true);

        return is_array($decoded) ? $decoded : [];
    }
}
