<?php

declare(strict_types=1);

use Phinx\Seed\AbstractSeed;

class UserSeeder extends AbstractSeed
{
    public function run(): void
    {
        $table = $this->table('users');
        
        // Truncate existing table to ensure single user state
        $this->execute('TRUNCATE TABLE users');

        $data = [
            [
                'name' => 'Sarah Connor',
                'email' => 'sarah@example.com',
                'password' => password_hash('password123', PASSWORD_DEFAULT),
                'avatar' => null,
                'status' => 'active',
                'created_at' => date('Y-m-d H:i:s'),
                'updated_at' => date('Y-m-d H:i:s'),
            ],
        ];

        $table->insert($data)->save();
    }
}
