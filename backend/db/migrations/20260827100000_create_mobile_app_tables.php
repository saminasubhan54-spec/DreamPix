<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class CreateMobileAppTables extends AbstractMigration
{
    public function up(): void
    {
        // Prompt favourites
        $this->table('prompt_favourites')
            ->addColumn('user_id', 'integer', ['null' => true, 'default' => null])
            ->addColumn('prompt_id', 'integer')
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP'])
            ->addIndex(['prompt_id'])
            ->addIndex(['user_id'])
            ->addIndex(['user_id', 'prompt_id'], ['unique' => true])
            ->create();

        // Prompt results (gallery)
        $this->table('prompt_results')
            ->addColumn('prompt_id', 'integer')
            ->addColumn('user_id', 'integer', ['null' => true, 'default' => null])
            ->addColumn('image_url', 'string', ['limit' => 500])
            ->addColumn('caption', 'text', ['null' => true, 'default' => null])
            ->addColumn('creator_handle', 'string', ['limit' => 100, 'default' => 'Anonymous'])
            ->addColumn('upvotes', 'integer', ['default' => 0])
            ->addColumn('status', 'string', ['limit' => 20, 'default' => 'pending'])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP'])
            ->addIndex(['prompt_id'])
            ->addIndex(['status'])
            ->create();

        // Result votes
        $this->table('result_votes')
            ->addColumn('result_id', 'integer')
            ->addColumn('user_id', 'integer', ['null' => true, 'default' => null])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP'])
            ->addIndex(['result_id'])
            ->addIndex(['user_id'])
            ->addIndex(['result_id', 'user_id'], ['unique' => true])
            ->create();

        // Result reports
        $this->table('result_reports')
            ->addColumn('result_id', 'integer')
            ->addColumn('user_id', 'integer', ['null' => true, 'default' => null])
            ->addColumn('reason', 'string', ['limit' => 500])
            ->addColumn('status', 'string', ['limit' => 20, 'default' => 'pending'])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP'])
            ->addIndex(['result_id'])
            ->create();

        // Trend drops
        $this->table('trend_drops')
            ->addColumn('title', 'string', ['limit' => 255])
            ->addColumn('theme', 'string', ['limit' => 100])
            ->addColumn('description', 'text', ['null' => true, 'default' => null])
            ->addColumn('drop_date', 'date')
            ->addColumn('status', 'string', ['limit' => 20, 'default' => 'active'])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP'])
            ->addIndex(['status'])
            ->addIndex(['drop_date'])
            ->create();

        // Trend drop prompts
        $this->table('trend_drop_prompts')
            ->addColumn('trend_drop_id', 'integer')
            ->addColumn('prompt_id', 'integer')
            ->addColumn('sort_order', 'integer', ['default' => 0])
            ->addIndex(['trend_drop_id'])
            ->addIndex(['prompt_id'])
            ->create();
    }

    public function down(): void
    {
        $this->dropTable('trend_drop_prompts');
        $this->dropTable('trend_drops');
        $this->dropTable('result_reports');
        $this->dropTable('result_votes');
        $this->dropTable('prompt_results');
        $this->dropTable('prompt_favourites');
    }
}
