<?php

declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class AddBioToUsersTable extends AbstractMigration
{
    public function change(): void
    {
        $table = $this->table('users');
        if ($table->exists()) {
            if (!$table->hasColumn('bio')) {
                $table->addColumn('bio', 'string', ['limit' => 500, 'null' => true, 'after' => 'avatar'])
                      ->update();
            }
        }
    }
}
