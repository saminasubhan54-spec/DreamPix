<?php

declare(strict_types=1);

use Phinx\Seed\AbstractSeed;

class CategorySeeder extends AbstractSeed
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Writing', 'slug' => 'writing', 'description' => 'Prompts for creative writing, storytelling, and content creation', 'icon' => 'bi-pen', 'status' => 'active', 'sort_order' => 1, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Coding', 'slug' => 'coding', 'description' => 'Prompts for programming, debugging, and code generation', 'icon' => 'bi-code-slash', 'status' => 'active', 'sort_order' => 2, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Marketing', 'slug' => 'marketing', 'description' => 'Prompts for marketing copy, ads, and campaigns', 'icon' => 'bi-megaphone', 'status' => 'active', 'sort_order' => 3, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Education', 'slug' => 'education', 'description' => 'Prompts for teaching, tutoring, and educational content', 'icon' => 'bi-book', 'status' => 'active', 'sort_order' => 4, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Business', 'slug' => 'business', 'description' => 'Prompts for business plans, proposals, and professional communication', 'icon' => 'bi-briefcase', 'status' => 'active', 'sort_order' => 5, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
            ['name' => 'Creative', 'slug' => 'creative', 'description' => 'Prompts for art, design, and creative projects', 'icon' => 'bi-palette', 'status' => 'active', 'sort_order' => 6, 'created_at' => date('Y-m-d H:i:s'), 'updated_at' => date('Y-m-d H:i:s')],
        ];

        $this->table('categories')->insert($categories)->save();
    }
}
