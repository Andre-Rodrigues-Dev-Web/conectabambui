<?php

declare(strict_types=1);

namespace ConectaBambui\Controllers;

use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Services\AuthService;
use ConectaBambui\Services\ProfileService;
use ConectaBambui\Validators\Validator;

final class ProfileController
{
    public function __construct(
        private readonly ProfileService $profiles,
        private readonly AuthService $auth,
    ) {}

    public function me(Request $_request): void
    {
        $userId = AuthContext::userId();
        if ($userId === null) {
            Response::error(401, 'UNAUTHENTICATED', 'Token ausente');
            return;
        }

        try {
            $profile = $this->profiles->getMe($userId);
        } catch (\Throwable $e) {
            Response::error(404, 'NOT_FOUND', 'Perfil não encontrado');
            return;
        }

        Response::ok(['profile' => $profile]);
    }

    public function byHandle(Request $_request, array $params): void
    {
        $handle = $params['handle'] ?? '';
        if (!is_string($handle) || $handle === '') {
            Response::error(422, 'VALIDATION_ERROR', 'Usuário inválido');
            return;
        }

        try {
            $profile = $this->profiles->getByHandle($handle);
        } catch (\Throwable $e) {
            Response::error(404, 'NOT_FOUND', 'Perfil não encontrado');
            return;
        }

        Response::ok(['profile' => $profile]);
    }

    public function completeOnboarding(Request $request): void
    {
        $userId = AuthContext::userId();
        if ($userId === null) {
            Response::error(401, 'UNAUTHENTICATED', 'Token ausente');
            return;
        }

        $input = $request->json ?? [];
        $bairro = Validator::requiredString($input, 'bairro', 0, 120);
        $rawInterests = Validator::requiredString($input, 'interests', 0, 1000) ?? '';
        $interests = array_values(
            array_filter(
                array_map('trim', explode(',', $rawInterests)),
                static fn (string $i) => $i !== '',
            ),
        );
        $interests = array_slice(array_unique($interests), 0, 30);

        try {
            $this->profiles->completeOnboarding($userId, $bairro === '' ? null : $bairro, $interests);
            $user = $this->auth->me($userId);
        } catch (\Throwable $e) {
            Response::error(400, 'ONBOARDING_FAILED', 'Falha ao concluir onboarding');
            return;
        }

        Response::ok(['user' => $user]);
    }
}

