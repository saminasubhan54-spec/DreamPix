<?php

declare(strict_types=1);

// Built-in PHP web server: serve static files directly if they exist
if (php_sapi_name() === 'cli-server') {
    $url = parse_url($_SERVER['REQUEST_URI'] ?? '');
    $file = __DIR__ . ($url['path'] ?? '');
    if (!empty($url['path']) && $url['path'] !== '/' && is_file($file)) {
        return false;
    }
}

require __DIR__ . '/../vendor/autoload.php';

use Dotenv\Dotenv;
use DI\ContainerBuilder;
use Slim\Factory\AppFactory;
use App\Middleware\CorsMiddleware;
use App\Middleware\ErrorMiddleware;
use App\Middleware\SessionMiddleware;
use Slim\Middleware\RoutingMiddleware;
use App\Services\DatabaseService;
use App\Services\ResponseService;
use App\Routes\ApiRoutes;
use App\Routes\AdminRoutes;

$dotenv = Dotenv::createImmutable(dirname(__DIR__));
$dotenv->load();

$containerBuilder = new ContainerBuilder();
$containerBuilder->addDefinitions(dirname(__DIR__) . '/src/Config/dependencies.php');
$container = $containerBuilder->build();

AppFactory::setContainer($container);
$app = AppFactory::create();

$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();
$app->add(new SessionMiddleware());
$app->add(new CorsMiddleware());
$app->add(new ErrorMiddleware((bool) ($_ENV['APP_DEBUG'] ?? false)));

ApiRoutes::register($app);
AdminRoutes::register($app);

$app->get('/', function ($request, $response) {
    $body = [
        'success' => true,
        'data' => [
            'app' => 'PromptDeck',
            'version' => '1.0.0',
        ],
        'message' => null,
    ];
    $response->getBody()->write(json_encode($body));
    return $response->withHeader('Content-Type', 'application/json');
});

$app->run();
