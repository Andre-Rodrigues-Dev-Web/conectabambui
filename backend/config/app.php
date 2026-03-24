<?php

declare(strict_types=1);

use ConectaBambui\Helpers\Env;

return [
    'name' => Env::get('APP_NAME', 'ConectaBambuí API'),
    'env' => Env::get('APP_ENV', 'local'),
    'debug' => Env::bool('APP_DEBUG', false),
    'timezone' => Env::get('APP_TIMEZONE', 'America/Sao_Paulo'),
];

