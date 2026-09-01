<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class FixAllPromptImages extends AbstractMigration
{
    public function up(): void
    {
        $updates = [
            'education' => 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80',
            'Friends' => 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&q=80',
            'Blog Post Writer' => 'https://images.unsplash.com/photo-1432821596592-e2c18b78144f?w=800&q=80',
            'Creative Story Generator' => 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80',
            'Email Sequence Writer' => 'https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=800&q=80',
            'Product Description Writer' => 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80',
            'Bug Fixer' => 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&q=80',
            'SEO Content Strategy' => 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
            'Email Marketing Campaign' => 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80',
            'Social Media Ad Campaign' => 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80',
            'Social Media Content Calendar' => 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=800&q=80',
            'Sci-Fi Mech Pilot' => 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80',
            'Artistic Portrait' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80',
            'Dating App Photo' => 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&q=80',
            'Lawyer Executive Portrait' => 'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=800&q=80',
            'Vintage Fashion Shoot' => 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80',
            'Cute Mascot Character' => 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800&q=80',
            'Twitter/X Engagement Post' => 'https://images.unsplash.com/photo-1611605697805-88ea5f2145b6?w=800&q=80',
            'Reels Hook Image' => 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=800&q=80',
        ];

        foreach ($updates as $title => $url) {
            $this->execute("UPDATE prompts SET image_url = '{$url}' WHERE title = '{$title}'");
        }

        // Direct ID overrides for exact unique mapping
        $this->execute("UPDATE prompts SET image_url = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80' WHERE id = 71");
        $this->execute("UPDATE prompts SET image_url = 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&q=80' WHERE id = 66");
        $this->execute("UPDATE prompts SET image_url = 'https://images.unsplash.com/photo-1509248961620-e65ce480e1df?w=800&q=80' WHERE id = 87");

        $categoryFallbacks = [
            'realistic-portraits' => 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80',
            'cinematic-photography' => 'https://images.unsplash.com/photo-1478720568477-152d9b164e63?w=800&q=80',
            'couple-romantic' => 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80',
            'profile-pictures' => 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&q=80',
            'professional-headshots' => 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&q=80',
            'fashion-editorial' => 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80',
            'product-photography' => 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
            'festival-seasonal' => 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80',
            'anime-cartoon' => 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80',
            '3d-characters' => 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
            'travel-outdoor' => 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
            'pets-animals' => 'https://images.unsplash.com/photo-1517849845537-4d257902454a?w=800&q=80',
            'interior-architecture' => 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&q=80',
            'wallpapers' => 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=800&q=80',
            'social-media-content' => 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80',
            'logos-branding' => 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800&q=80',
            'writing' => 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80',
            'coding' => 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
            'marketing' => 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=800&q=80',
            'education' => 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80',
            'business' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
            'creative' => 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80',
        ];

        foreach ($categoryFallbacks as $slug => $fallbackUrl) {
            $sql = "UPDATE prompts p 
                    JOIN categories c ON p.category_id = c.id 
                    SET p.image_url = '{$fallbackUrl}' 
                    WHERE c.slug = '{$slug}' AND (p.image_url IS NULL OR p.image_url = '')";
            $this->execute($sql);
        }

        $defaultFallback = 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80';
        $this->execute("UPDATE prompts SET image_url = '{$defaultFallback}' WHERE image_url IS NULL OR image_url = ''");
    }

    public function down(): void
    {
    }
}
