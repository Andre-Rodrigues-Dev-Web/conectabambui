<?php

declare(strict_types=1);

use ConectaBambui\Helpers\Env;

return [
    'jwt_secret' => Env::get('JWT_SECRET', 'change-me'),
    'access_ttl_seconds' => Env::int('JWT_ACCESS_TTL', 900),
    'refresh_ttl_seconds' => Env::int('JWT_REFRESH_TTL', 2592000),
    'refresh_rotate' => true,
];

