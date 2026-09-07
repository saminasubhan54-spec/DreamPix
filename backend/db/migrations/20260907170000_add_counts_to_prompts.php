<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class AddCountsToPrompts extends AbstractMigration
{
    public function up(): void
    {
        $table = $this->table('prompts');
        if (!$table->hasColumn('copy_count')) {
            $table->addColumn('copy_count', 'integer', ['default' => 0, 'null' => false, 'after' => 'status']);
        }
        if (!$table->hasColumn('favourite_count')) {
            $table->addColumn('favourite_count', 'integer', ['default' => 0, 'null' => false, 'after' => 'copy_count']);
        }
        $table->update();
    }

    public function down(): void
    {
        $table = $this->table('prompts');
        if ($table->hasColumn('copy_count')) {
            $table->removeColumn('copy_count');
        }
        if ($table->hasColumn('favourite_count')) {
            $table->removeColumn('favourite_count');
        }
        $table->update();
    }
}
