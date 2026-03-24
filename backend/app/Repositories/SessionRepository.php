<?php

declare(strict_types=1);

namespace ConectaBambui\Repositories;

use ConectaBambui\Helpers\Database;
use ConectaBambui\Helpers\Uuid;
use PDO;

final class SessionRepository
{
    public function create(string $userId, string $refreshToken, int $refreshTtlSeconds, string $ip, ?string $userAgent): array
    {
        $id = Uuid::v4();
        $security = require __DIR__ . '/../../config/security.php';
        $hash = $this->hashToken($refreshToken, (string) $security['jwt_secret']);
        $expiresAt = (new \DateTimeImmutable())->modify('+' . $refreshTtlSeconds . ' seconds')->format('Y-m-d H:i:s');

        $stmt = Database::pdo()->prepare(
            'INSERT INTO user_sessions (id, user_id, refresh_token_hash, ip, user_agent, created_at, last_used_at, expires_at)
            VALUES (:id,:u,:h,:ip,:ua,NOW(),NOW(),:exp)',
        );
        $stmt->execute([
            ':id' => $id,
            ':u' => $userId,
            ':h' => $hash,
            ':ip' => $ip,
            ':ua' => $userAgent,
            ':exp' => $expiresAt,
        ]);

        return ['id' => $id, 'hash' => $hash, 'expires_at' => $expiresAt];
    }

    public function findValidByRefreshToken(string $refreshToken): ?array
    {
        $security = require __DIR__ . '/../../config/security.php';
        $hash = $this->hashToken($refreshToken, (string) $security['jwt_secret']);
        $stmt = Database::pdo()->prepare(
            'SELECT id, user_id, refresh_token_hash, expires_at, revoked_at
            FROM user_sessions
            WHERE refresh_token_hash = :h AND revoked_at IS NULL AND expires_at > NOW()
            LIMIT 1',
        );
        $stmt->execute([':h' => $hash]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
        return $row ?: null;
    }

    public function rotate(string $sessionId, string $newRefreshToken): void
    {
        $security = require __DIR__ . '/../../config/security.php';
        $newHash = $this->hashToken($newRefreshToken, (string) $security['jwt_secret']);

        $stmt = Database::pdo()->prepare(
            'UPDATE user_sessions SET refresh_token_hash = :h, last_used_at = NOW() WHERE id = :id',
        );
        $stmt->execute([':h' => $newHash, ':id' => $sessionId]);
    }

    public function touch(string $sessionId): void
    {
        $stmt = Database::pdo()->prepare('UPDATE user_sessions SET last_used_at = NOW() WHERE id = :id');
        $stmt->execute([':id' => $sessionId]);
    }

    public function revokeByRefreshToken(string $refreshToken): void
    {
        $security = require __DIR__ . '/../../config/security.php';
        $hash = $this->hashToken($refreshToken, (string) $security['jwt_secret']);
        $stmt = Database::pdo()->prepare(
            'UPDATE user_sessions SET revoked_at = NOW() WHERE refresh_token_hash = :h AND revoked_at IS NULL',
        );
        $stmt->execute([':h' => $hash]);
    }

    private function hashToken(string $token, string $secret): string
    {
        return hash_hmac('sha256', $token, $secret);
    }
}

