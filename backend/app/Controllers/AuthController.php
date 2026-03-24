<?php

declare(strict_types=1);

namespace ConectaBambui\Controllers;

use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Services\AuthService;
use ConectaBambui\Validators\Validator;

final class AuthController
{
    public function __construct(
        private readonly AuthService $auth,
    ) {}

    public function register(Request $request): void
    {
        $input = $request->json ?? [];
        $name = Validator::requiredString($input, 'name', 2, 120);
        $email = Validator::email($input, 'email');
        $phone = Validator::requiredString($input, 'phone', 8, 20);
        $password = Validator::requiredString($input, 'password', 8, 200);

        if ($name === null || $email === null || $phone === null || $password === null) {
            Response::error(422, 'VALIDATION_ERROR', 'Dados inválidos');
            return;
        }

        try {
            $result = $this->auth->register(
                ['name' => $name, 'email' => $email, 'phone' => $phone, 'password' => $password],
                $request->ip,
                $request->headers['user-agent'] ?? null,
            );
        } catch (\Throwable $e) {
            Response::error(400, 'REGISTER_FAILED', $e->getMessage());
            return;
        }

        Response::created($result);
    }

    public function login(Request $request): void
    {
        $input = $request->json ?? [];
        $login = Validator::requiredString($input, 'login', 3, 255);
        $password = Validator::requiredString($input, 'password', 8, 200);
        if ($login === null || $password === null) {
            Response::error(422, 'VALIDATION_ERROR', 'Dados inválidos');
            return;
        }

        try {
            $result = $this->auth->login(
                $login,
                $password,
                $request->ip,
                $request->headers['user-agent'] ?? null,
            );
        } catch (\DomainException $e) {
            Response::error(401, 'INVALID_CREDENTIALS', 'Credenciais inválidas');
            return;
        } catch (\Throwable $e) {
            Response::error(500, 'LOGIN_FAILED', 'Falha ao realizar login');
            return;
        }

        Response::ok($result);
    }

    public function refresh(Request $request): void
    {
        $input = $request->json ?? [];
        $refreshToken = Validator::requiredString($input, 'refreshToken', 20, 2000);
        if ($refreshToken === null) {
            Response::error(422, 'VALIDATION_ERROR', 'Dados inválidos');
            return;
        }

        try {
            $result = $this->auth->refresh($refreshToken, $request->ip, $request->headers['user-agent'] ?? null);
        } catch (\DomainException $e) {
            Response::error(401, 'INVALID_SESSION', 'Sessão inválida');
            return;
        } catch (\Throwable $e) {
            Response::error(500, 'REFRESH_FAILED', 'Falha ao renovar sessão');
            return;
        }

        Response::ok($result);
    }

    public function logout(Request $request): void
    {
        $input = $request->json ?? [];
        $refreshToken = Validator::requiredString($input, 'refreshToken', 20, 2000);
        if ($refreshToken === null) {
            Response::error(422, 'VALIDATION_ERROR', 'Dados inválidos');
            return;
        }

        $this->auth->logout($refreshToken);
        Response::ok(['success' => true]);
    }

    public function me(Request $_request): void
    {
        $userId = AuthContext::userId();
        if ($userId === null) {
            Response::error(401, 'UNAUTHENTICATED', 'Token ausente');
            return;
        }

        try {
            $user = $this->auth->me($userId);
        } catch (\Throwable $e) {
            Response::error(404, 'NOT_FOUND', 'Usuário não encontrado');
            return;
        }

        Response::ok(['user' => $user]);
    }
}
