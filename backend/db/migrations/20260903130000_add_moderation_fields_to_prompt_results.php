<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class AddModerationFieldsToPromptResults extends AbstractMigration
{
    public function up(): void
    {
        $table = $this->table('prompt_results');

        if (!$table->hasColumn('rejection_reason')) {
            $table->addColumn('rejection_reason', 'text', ['null' => true, 'default' => null]);
        }

        if (!$table->hasColumn('approved_at')) {
            $table->addColumn('approved_at', 'timestamp', ['null' => true, 'default' => null]);
        }

        if (!$table->hasColumn('approved_by')) {
            $table->addColumn('approved_by', 'integer', ['null' => true, 'default' => null]);
        }

        $table->update();
    }

    public function down(): void
    {
        $table = $this->table('prompt_results');

        if ($table->hasColumn('rejection_reason')) {
            $table->removeColumn('rejection_reason');
        }

        if ($table->hasColumn('approved_at')) {
            $table->removeColumn('approved_at');
        }

        if ($table->hasColumn('approved_by')) {
            $table->removeColumn('approved_by');
        }

        $table->update();
    }
}
