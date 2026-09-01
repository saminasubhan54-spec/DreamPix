<?php

require __DIR__ . '/vendor/autoload.php';

$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->load();

$db = new App\Services\DatabaseService();
$rows = $db->fetchAll("SELECT id, user_id, title, image_url, status FROM prompts WHERE title IN ('Friends', 'education') OR user_id IS NOT NULL");

echo json_encode($rows, JSON_PRETTY_PRINT);
