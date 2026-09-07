<?php

declare(strict_types=1);

use Phinx\Seed\AbstractSeed;

class RegionalPromptsSeeder extends AbstractSeed
{
    public function run(): void
    {
        require __DIR__ . '/../../seed_regional_prompts.php';
    }
}
