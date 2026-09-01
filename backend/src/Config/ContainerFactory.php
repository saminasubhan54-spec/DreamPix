<?php

declare(strict_types=1);

namespace App\Config;

use DI\ContainerBuilder;
use Slim\App;

class ContainerFactory
{
    public static function create(): \Psr\Container\ContainerInterface
    {
        $containerBuilder = new ContainerBuilder();

        $containerBuilder->addDefinitions(__DIR__ . '/dependencies.php');

        return $containerBuilder->build();
    }
}
