<?php

declare(strict_types=1);

use Psr\Container\ContainerInterface;
use Slim\App;
use Slim\Psr7\Factory\ResponseFactory;
use App\Services\DatabaseService;
use App\Services\ResponseService;
use App\Middleware\CorsMiddleware;
use App\Middleware\ErrorMiddleware;
use App\Middleware\SessionMiddleware;
use Smarty;

return [
    'settings' => [
        'displayErrorDetails' => (bool) ($_ENV['APP_DEBUG'] ?? false),
        'logErrorDetails' => true,
        'addContentLengthHeader' => false,
    ],

    App::class => function (ContainerInterface $container) {
        $responseFactory = new ResponseFactory();
        $app = new App($responseFactory, $container);

        $settings = $container->get('settings');
        $app->add(new ErrorMiddleware($settings['displayErrorDetails']));

        return $app;
    },

    DatabaseService::class => function (ContainerInterface $container) {
        return new DatabaseService();
    },

    ResponseService::class => function (ContainerInterface $container) {
        return new ResponseService();
    },

    CorsMiddleware::class => function (ContainerInterface $container) {
        return new CorsMiddleware();
    },

    ErrorMiddleware::class => function (ContainerInterface $container) {
        $settings = $container->get('settings');
        return new ErrorMiddleware(
            $settings['displayErrorDetails']
        );
    },

    SessionMiddleware::class => function (ContainerInterface $container) {
        return new SessionMiddleware();
    },

    Smarty::class => function (ContainerInterface $container) {
        $smarty = new Smarty();
        $smarty->setTemplateDir(__DIR__ . '/../../templates');
        $smarty->setCompileDir(__DIR__ . '/../../storage/cache/smarty');

        $baseDir = dirname(__DIR__, 2);
        if (!is_dir($baseDir . '/storage/cache/smarty')) {
            mkdir($baseDir . '/storage/cache/smarty', 0755, true);
        }

        $smarty->assign('app_url', $_ENV['APP_URL'] ?? 'http://localhost:8000');
        $smarty->assign('app_name', 'PromptDeck Admin');

        return $smarty;
    },
];
