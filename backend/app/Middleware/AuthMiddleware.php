<?php

declare(strict_types=1);

namespace ConectaBambui\Middleware;

use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Jwt;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Repositories\UserRepository;

final class AuthMiddleware
{
    public function __construct(
        private readonly UserRepository $users,
    ) {}

    public function __invoke(Request $request, array $_params, callable $next): void
    {
        $token = $request->bearerToken;
        if (!$token) {
            Response::error(401, 'UNAUTHENTICATED', 'Token ausente');
            return;
        }

        $security = require __DIR__ . '/../../config/security.php';
        try {
            $payload = Jwt::decode($token, (string) $security['jwt_secret']);
        } catch (\Throwable $e) {
            Response::error(401, 'UNAUTHENTICATED', 'Token inválido');
            return;
        }

        $userId = $payload['sub'] ?? null;
        if (!is_string($userId) || $userId === '') {
            Response::error(401, 'UNAUTHENTICATED', 'Token inválido');
            return;
        }

        $user = $this->users->findById($userId);
        if ($user === null) {
            Response::error(401, 'UNAUTHENTICATED', 'Usuário não encontrado');
            return;
        }

        $roles = is_array($payload['roles'] ?? null) ? $payload['roles'] : [];
        $roles = array_values(array_filter($roles, static fn ($r) => is_string($r) && $r !== ''));

        AuthContext::set($userId, $roles);
        $next();
    }
}
