<?php

declare(strict_types=1);

namespace ConectaBambui\Middleware;

use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;

final class RoleMiddleware
{
    public function __construct(
        private readonly array $allowed,
    ) {}

    public function __invoke(Request $_request, array $_params, callable $next): void
    {
        $roles = AuthContext::roles();
        $has = false;
        foreach ($roles as $r) {
            if (in_array($r, $this->allowed, true)) {
                $has = true;
                break;
            }
        }

        if (!$has) {
            Response::error(403, 'FORBIDDEN', 'Sem permissão');
            return;
        }

        $next();
    }
}

