<?php

declare(strict_types=1);

use Phinx\Seed\AbstractSeed;

class PhotoCategorySeeder extends AbstractSeed
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Realistic Portraits', 'slug' => 'realistic-portraits', 'description' => 'Lifelike portrait prompts for AI photo generation', 'icon' => null, 'status' => 'active', 'sort_order' => 1, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Cinematic Photography', 'slug' => 'cinematic-photography', 'description' => 'Movie-style cinematic photo prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 2, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Couple & Romantic', 'slug' => 'couple-romantic', 'description' => 'Romantic and couple photography prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 3, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Profile Pictures', 'slug' => 'profile-pictures', 'description' => 'Professional and creative profile photo prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 4, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Professional Headshots', 'slug' => 'professional-headshots', 'description' => 'Business and professional headshot prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 5, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Fashion & Editorial', 'slug' => 'fashion-editorial', 'description' => 'High fashion and editorial photography prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 6, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Product Photography', 'slug' => 'product-photography', 'description' => 'Product and still life photo prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 7, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Festival & Seasonal', 'slug' => 'festival-seasonal', 'description' => 'Holiday and seasonal celebration prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 8, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Anime & Cartoon', 'slug' => 'anime-cartoon', 'description' => 'Anime and cartoon style character prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 9, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => '3D Characters', 'slug' => '3d-characters', 'description' => '3D rendered character and avatar prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 10, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Travel & Outdoor', 'slug' => 'travel-outdoor', 'description' => 'Travel photography and outdoor adventure prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 11, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Pets & Animals', 'slug' => 'pets-animals', 'description' => 'Pet and wildlife photography prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 12, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Interior & Architecture', 'slug' => 'interior-architecture', 'description' => 'Interior design and architecture photo prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 13, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Wallpapers', 'slug' => 'wallpapers', 'description' => 'Desktop and mobile wallpaper prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 14, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Social Media Content', 'slug' => 'social-media-content', 'description' => 'Instagram, TikTok and social media photo prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 15, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Logos & Branding', 'slug' => 'logos-branding', 'description' => 'Logo design and branding visual prompts', 'icon' => null, 'status' => 'active', 'sort_order' => 16, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
        ];

        $this->table('categories')->insert($categories)->save();
    }
}
