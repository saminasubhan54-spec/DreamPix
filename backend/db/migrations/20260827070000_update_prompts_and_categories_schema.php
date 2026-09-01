<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class UpdatePromptsAndCategoriesSchema extends AbstractMigration
{
    public function up(): void
    {
        $this->execute("DROP TABLE IF EXISTS prompts");
        $this->execute("DROP TABLE IF EXISTS categories");

        $this->table('categories')
            ->addColumn('name', 'string', ['limit' => 255])
            ->addColumn('slug', 'string', ['limit' => 255])
            ->addColumn('description', 'text', ['null' => true, 'default' => null])
            ->addColumn('icon', 'string', ['limit' => 255, 'null' => true, 'default' => null])
            ->addColumn('status', 'string', ['limit' => 20, 'default' => 'active'])
            ->addColumn('sort_order', 'integer', ['default' => 0])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP'])
            ->addColumn('updated_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP'])
            ->addIndex(['slug'], ['unique' => true])
            ->addIndex(['status'])
            ->create();

        $this->table('prompts')
            ->addColumn('title', 'string', ['limit' => 255])
            ->addColumn('prompt_body', 'text')
            ->addColumn('negative_prompt', 'text', ['null' => true, 'default' => null])
            ->addColumn('category_id', 'integer', ['null' => true, 'default' => null])
            ->addColumn('tags', 'string', ['limit' => 1000, 'null' => true, 'default' => null])
            ->addColumn('input_requirement', 'string', ['limit' => 50, 'default' => 'none'])
            ->addColumn('input_notes', 'text', ['null' => true, 'default' => null])
            ->addColumn('best_models', 'string', ['limit' => 500, 'null' => true, 'default' => null])
            ->addColumn('difficulty', 'string', ['limit' => 20, 'default' => 'beginner'])
            ->addColumn('status', 'string', ['limit' => 20, 'default' => 'draft'])
            ->addColumn('created_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP'])
            ->addColumn('updated_at', 'timestamp', ['default' => 'CURRENT_TIMESTAMP'])
            ->addIndex(['status'])
            ->addIndex(['category_id'])
            ->create();
    }

    public function down(): void
    {
        $this->execute("DROP TABLE IF EXISTS prompts");
        $this->execute("DROP TABLE IF EXISTS categories");
    }
}
