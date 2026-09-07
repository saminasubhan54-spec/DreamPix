<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class AddVideoMetadataToPrompts extends AbstractMigration
{
    public function up(): void
    {
        $table = $this->table('prompts');
        if (!$table->hasColumn('camera_motion')) {
            $table->addColumn('camera_motion', 'string', ['limit' => 255, 'null' => true, 'default' => null]);
        }
        if (!$table->hasColumn('video_aspect_ratio')) {
            $table->addColumn('video_aspect_ratio', 'string', ['limit' => 50, 'null' => true, 'default' => null]);
        }
        if (!$table->hasColumn('video_duration')) {
            $table->addColumn('video_duration', 'string', ['limit' => 50, 'null' => true, 'default' => null]);
        }
        if (!$table->hasColumn('framerate')) {
            $table->addColumn('framerate', 'string', ['limit' => 50, 'null' => true, 'default' => null]);
        }
        if (!$table->hasColumn('seed')) {
            $table->addColumn('seed', 'string', ['limit' => 50, 'null' => true, 'default' => null]);
        }
        if (!$table->hasColumn('style')) {
            $table->addColumn('style', 'string', ['limit' => 100, 'null' => true, 'default' => null]);
        }
        $table->update();
    }

    public function down(): void
    {
        $table = $this->table('prompts');
        foreach (['camera_motion', 'video_aspect_ratio', 'video_duration', 'framerate', 'seed', 'style'] as $col) {
            if ($table->hasColumn($col)) {
                $table->removeColumn($col);
            }
        }
        $table->update();
    }
}
