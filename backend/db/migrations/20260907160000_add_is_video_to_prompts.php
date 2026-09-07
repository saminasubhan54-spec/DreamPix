<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class AddIsVideoToPrompts extends AbstractMigration
{
    public function up(): void
    {
        $table = $this->table('prompts');
        if (!$table->hasColumn('is_video')) {
            $table->addColumn('is_video', 'boolean', ['default' => 0, 'null' => false, 'after' => 'status'])
                  ->update();
        }
    }

    public function down(): void
    {
        $table = $this->table('prompts');
        if ($table->hasColumn('is_video')) {
            $table->removeColumn('is_video')
                  ->update();
        }
    }
}
