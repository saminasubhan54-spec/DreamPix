<?php

declare(strict_types=1);

namespace App\Helpers;

class ImageUploadHelper
{
    public static function processImageUrl(?string $imageUrl): string
    {
        if (empty($imageUrl)) {
            return '';
        }

        $imageUrl = trim($imageUrl);

        if (preg_match('/^data:image\/(\w+);base64,(.*)$/s', $imageUrl, $matches)) {
            $type = strtolower($matches[1]);
            if ($type === 'jpeg') {
                $type = 'jpg';
            }
            $imageData = base64_decode($matches[2]);
            if ($imageData !== false) {
                $uploadDir = dirname(__DIR__, 2) . '/public/uploads/prompts';
                if (!is_dir($uploadDir)) {
                    mkdir($uploadDir, 0755, true);
                }
                $filename = 'prompt_user_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $type;
                $targetPath = $uploadDir . '/' . $filename;
                if (file_put_contents($targetPath, $imageData) !== false) {
                    return '/uploads/prompts/' . $filename;
                }
            }
        }

        return $imageUrl;
    }
}
