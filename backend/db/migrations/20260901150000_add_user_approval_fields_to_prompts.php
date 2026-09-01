<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class AddUserApprovalFieldsToPrompts extends AbstractMigration
{
    public function up(): void
    {
        $table = $this->table('prompts');

        if (!$table->hasColumn('user_id')) {
            $table->addColumn('user_id', 'integer', ['null' => true, 'default' => null]);
        }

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

        if (!$table->hasIndex('user_id')) {
            $table->addIndex(['user_id'])->update();
        }

        // Migrate existing system prompts from 'draft' to 'published'
        $this->execute("UPDATE prompts SET status = 'published' WHERE status = 'approved' OR status = 'draft'");
    }

    public function down(): void
    {
        $table = $this->table('prompts');

        if ($table->hasIndex('user_id')) {
            $table->removeIndex(['user_id']);
        }

        if ($table->hasColumn('user_id')) {
            $table->removeColumn('user_id');
        }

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
