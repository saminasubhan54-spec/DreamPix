<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class AddImageUrlToPrompts extends AbstractMigration
{
    public function up(): void
    {
        $table = $this->table('prompts');
        if (!$table->hasColumn('image_url')) {
            $table->addColumn('image_url', 'string', ['limit' => 500, 'null' => true, 'default' => null])
                  ->update();
        }
    }

    public function down(): void
    {
        $table = $this->table('prompts');
        if ($table->hasColumn('image_url')) {
            $table->removeColumn('image_url')
                  ->update();
        }
    }
}