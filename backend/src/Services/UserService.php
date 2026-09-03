<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\UserRepository;
use App\Exceptions\ValidationException;
use App\Exceptions\AppException;

class UserService
{
    private UserRepository $userRepo;
    private string $secretKey;

    public function __construct(UserRepository $userRepo)
    {
        $this->userRepo = $userRepo;
        $this->secretKey = $_ENV['APP_SECRET'] ?? $_ENV['APP_KEY'] ?? 'prompteo-secret-key-2026';
    }

    public function register(string $name, string $email, string $password, ?string $bio = null): array
    {
        $name = trim($name);
        $email = trim(strtolower($email));

        if (empty($name)) {
            throw new ValidationException('Name is required');
        }
        if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new ValidationException('A valid email address is required');
        }
        if (empty($password) || strlen($password) < 6) {
            throw new ValidationException('Password must be at least 6 characters long');
        }

        $existing = $this->userRepo->findByEmail($email);
        if ($existing !== null) {
            throw new ValidationException('A user with this email address already exists');
        }

        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
        $userId = $this->userRepo->create([
            'name' => $name,
            'email' => $email,
            'password' => $hashedPassword,
            'bio' => $bio ?? 'AI Prompt Enthusiast',
            'avatar' => null,
            'status' => 'active',
        ]);

        $user = $this->userRepo->findById($userId);
        if ($user === null) {
            throw new AppException('Failed to create user record');
        }

        $token = $this->generateToken($userId);

        return [
            'user' => $this->formatUser($user),
            'token' => $token,
        ];
    }

    public function login(string $email, string $password): array
    {
        $email = trim(strtolower($email));

        if (empty($email) || empty($password)) {
            throw new ValidationException('Email and password are required');
        }

        $userWithPassword = $this->userRepo->findByEmail($email);
        if ($userWithPassword === null || !password_verify($password, $userWithPassword['password'])) {
            throw new ValidationException('Invalid email or password');
        }

        if (($userWithPassword['status'] ?? 'active') !== 'active') {
            throw new ValidationException('Your account has been deactivated');
        }

        $user = $this->userRepo->findById((int) $userWithPassword['id']);
        $token = $this->generateToken((int) $userWithPassword['id']);

        return [
            'user' => $this->formatUser($user),
            'token' => $token,
        ];
    }

    public function getProfile(int $userId): array
    {
        $user = $this->userRepo->findById($userId);
        if ($user === null) {
            throw new AppException('User not found', 404);
        }

        return $this->formatUser($user);
    }

    public function updateProfile(int $userId, array $data): array
    {
        $user = $this->userRepo->findById($userId);
        if ($user === null) {
            throw new AppException('User not found', 404);
        }

        if (isset($data['email'])) {
            $newEmail = trim(strtolower($data['email']));
            if (!empty($newEmail) && $newEmail !== $user['email']) {
                if (!filter_var($newEmail, FILTER_VALIDATE_EMAIL)) {
                    throw new ValidationException('Invalid email address format');
                }
                $existing = $this->userRepo->findByEmail($newEmail);
                if ($existing !== null && (int)$existing['id'] !== $userId) {
                    throw new ValidationException('Email address is already in use');
                }
            }
        }

        $this->userRepo->update($userId, $data);
        $updatedUser = $this->userRepo->findById($userId);
        return $this->formatUser($updatedUser);
    }

    public function generateToken(int $userId): string
    {
        $time = time();
        $payload = $userId . ':' . $time;
        $hash = hash_hmac('sha256', $payload, $this->secretKey);
        return base64_encode($payload . ':' . $hash);
    }

    public function verifyToken(string $token): ?int
    {
        try {
            $decoded = base64_decode($token, true);
            if (!$decoded) return null;

            $parts = explode(':', $decoded);
            if (count($parts) !== 3) return null;

            [$userIdStr, $timeStr, $hash] = $parts;
            $userId = (int) $userIdStr;
            $payload = $userIdStr . ':' . $timeStr;

            $expectedHash = hash_hmac('sha256', $payload, $this->secretKey);
            $legacyHash = hash_hmac('sha256', $payload, 'promptdeck-secret-key-2026');
            if (!hash_equals($expectedHash, $hash) && !hash_equals($legacyHash, $hash)) {
                return null;
            }

            return $userId;
        } catch (\Throwable $e) {
            return null;
        }
    }

    private function formatUser(array $user): array
    {
        $initial = !empty($user['name']) ? strtoupper(substr($user['name'], 0, 1)) : 'P';
        return [
            'id' => (int) $user['id'],
            'name' => $user['name'],
            'username' => $user['name'],
            'email' => $user['email'],
            'bio' => $user['bio'] ?? 'AI Prompt Enthusiast',
            'avatar' => $user['avatar'] ?? $initial,
            'status' => $user['status'] ?? 'active',
            'created_at' => $user['created_at'],
        ];
    }
}
