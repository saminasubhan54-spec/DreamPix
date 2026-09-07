<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class ResetEngagementCounts extends AbstractMigration
{
    public function up(): void
    {
        $this->execute('UPDATE prompts SET favourite_count = 0, copy_count = 0');
    }

    public function down(): void
    {
    }
}
