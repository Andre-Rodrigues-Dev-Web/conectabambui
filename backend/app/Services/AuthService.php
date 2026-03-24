<?php

declare(strict_types=1);

namespace ConectaBambui\Services;

use ConectaBambui\Helpers\Jwt;
use ConectaBambui\Helpers\Uuid;
use ConectaBambui\Repositories\ProfileRepository;
use ConectaBambui\Repositories\SessionRepository;
use ConectaBambui\Repositories\UserRepository;

final class AuthService
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly ProfileRepository $profiles,
        private readonly SessionRepository $sessions,
    ) {}

    public function register(array $input, string $ip, ?string $userAgent): array
    {
        $passwordHash = password_hash($input['password'], PASSWORD_ARGON2ID);
        if ($passwordHash === false) {
            throw new \RuntimeException('Falha ao criar senha');
        }

        $user = $this->users->create([
            'name' => $input['name'],
            'email' => $input['email'],
            'phone' => $input['phone'],
            'password_hash' => $passwordHash,
        ]);
        $this->profiles->createForUser($user['id']);
        $this->users->ensureDefaultRole($user['id']);

        return $this->issueTokensAndUser($user['id'], $ip, $userAgent);
    }

    public function login(string $login, string $password, string $ip, ?string $userAgent): array
    {
        $user = $this->users->findByLogin($login);
        if ($user === null) {
            throw new \DomainException('Credenciais inválidas');
        }

        $hash = (string) ($user['password_hash'] ?? '');
        if (!password_verify($password, $hash)) {
            throw new \DomainException('Credenciais inválidas');
        }

        return $this->issueTokensAndUser((string) $user['id'], $ip, $userAgent);
    }

    public function refresh(string $refreshToken, string $ip, ?string $userAgent): array
    {
        $session = $this->sessions->findValidByRefreshToken($refreshToken);
        if ($session === null) {
            throw new \DomainException('Sessão inválida');
        }

        $userId = (string) $session['user_id'];
        $this->sessions->touch((string) $session['id']);

        $security = require __DIR__ . '/../../config/security.php';
        if (($security['refresh_rotate'] ?? true) === true) {
            $newRefresh = $this->generateRefreshToken();
            $this->sessions->rotate((string) $session['id'], $newRefresh);
            $refreshToken = $newRefresh;
        }

        $tokens = $this->issueAccessToken($userId);

        return [
            'accessToken' => $tokens['accessToken'],
            'refreshToken' => $refreshToken,
            'expiresIn' => $tokens['expiresIn'],
        ];
    }

    public function logout(string $refreshToken): void
    {
        $this->sessions->revokeByRefreshToken($refreshToken);
    }

    public function me(string $userId): array
    {
        $user = $this->users->findById($userId);
        if ($user === null) {
            throw new \RuntimeException('Usuário não encontrado');
        }

        $roles = $this->users->getRoles($userId);
        $profile = $this->profiles->getByUserId($userId);

        return $this->mapAuthUser($user, $roles, $profile);
    }

    private function issueTokensAndUser(string $userId, string $ip, ?string $userAgent): array
    {
        $roles = $this->users->getRoles($userId);
        $user = $this->users->findById($userId);
        $profile = $this->profiles->getByUserId($userId);
        if ($user === null || $profile === null) {
            throw new \RuntimeException('Falha ao criar sessão');
        }

        $access = $this->issueAccessToken($userId, $roles);

        $security = require __DIR__ . '/../../config/security.php';
        $refreshToken = $this->generateRefreshToken();
        $this->sessions->create(
            $userId,
            $refreshToken,
            (int) $security['refresh_ttl_seconds'],
            $ip,
            $userAgent,
        );

        return [
            'user' => $this->mapAuthUser($user, $roles, $profile),
            'tokens' => [
                'accessToken' => $access['accessToken'],
                'refreshToken' => $refreshToken,
                'expiresIn' => $access['expiresIn'],
            ],
        ];
    }

    private function issueAccessToken(string $userId, ?array $roles = null): array
    {
        $security = require __DIR__ . '/../../config/security.php';
        $ttl = (int) $security['access_ttl_seconds'];
        $now = time();

        $claims = [
            'iss' => 'conectabambui',
            'sub' => $userId,
            'iat' => $now,
            'exp' => $now + $ttl,
            'jti' => Uuid::v4(),
            'roles' => $roles ?? $this->users->getRoles($userId),
        ];

        $token = Jwt::encode($claims, (string) $security['jwt_secret']);

        return ['accessToken' => $token, 'expiresIn' => $ttl];
    }

    private function generateRefreshToken(): string
    {
        return rtrim(strtr(base64_encode(random_bytes(48)), '+/', '-_'), '=');
    }

    private function mapAuthUser(array $user, array $roles, array $profile): array
    {
        $interests = json_decode((string) ($profile['interests_json'] ?? '[]'), true);
        if (!is_array($interests)) {
            $interests = [];
        }

        return [
            'id' => (string) $user['id'],
            'name' => (string) $user['name'],
            'email' => (string) $user['email'],
            'handle' => (string) $user['handle'],
            'roles' => $roles,
            'city' => $profile['city'],
            'bairro' => $profile['bairro'],
            'onboardingCompleted' => (bool) $profile['onboarding_completed'],
        ];
    }
}
