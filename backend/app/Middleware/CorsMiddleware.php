<?php

declare(strict_types=1);

namespace ConectaBambui\Middleware;

use ConectaBambui\Helpers\Request;

final class CorsMiddleware
{
    public function __invoke(Request $request, array $_params, callable $next): void
    {
        $origin = $request->headers['origin'] ?? '*';
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
        header('Access-Control-Allow-Methods: GET,POST,PUT,PATCH,DELETE,OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
        header('Access-Control-Max-Age: 600');

        if ($request->method === 'OPTIONS') {
            http_response_code(204);
            return;
        }

        $next();
    }
}

