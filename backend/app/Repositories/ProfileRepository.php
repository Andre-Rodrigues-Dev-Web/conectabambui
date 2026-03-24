<?php

declare(strict_types=1);

namespace ConectaBambui\Repositories;

use ConectaBambui\Helpers\Database;
use PDO;

final class ProfileRepository
{
    public function createForUser(string $userId): void
    {
        $stmt = Database::pdo()->prepare(
            'INSERT INTO user_profiles (user_id, bio, city, bairro, profession, interests_json, verified, onboarding_completed, created_at, updated_at)
            VALUES (:u, NULL, NULL, NULL, NULL, JSON_ARRAY(), 0, 0, NOW(), NOW())',
        );
        $stmt->execute([':u' => $userId]);
    }

    public function getByUserId(string $userId): ?array
    {
        $stmt = Database::pdo()->prepare(
            'SELECT u.id as user_id, u.handle, u.name, p.bio, p.city, p.bairro, p.profession, p.interests_json, p.verified, p.onboarding_completed
            FROM users u
            INNER JOIN user_profiles p ON p.user_id = u.id
            WHERE u.id = :u AND u.deleted_at IS NULL
            LIMIT 1',
        );
        $stmt->execute([':u' => $userId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
        return $row ?: null;
    }

    public function getByHandle(string $handle): ?array
    {
        $stmt = Database::pdo()->prepare(
            'SELECT u.id as user_id, u.handle, u.name, p.bio, p.city, p.bairro, p.profession, p.interests_json, p.verified, p.onboarding_completed
            FROM users u
            INNER JOIN user_profiles p ON p.user_id = u.id
            WHERE u.handle = :h AND u.deleted_at IS NULL
            LIMIT 1',
        );
        $stmt->execute([':h' => $handle]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
        return $row ?: null;
    }

    public function completeOnboarding(string $userId, ?string $bairro, array $interests): ?array
    {
        $stmt = Database::pdo()->prepare(
            'UPDATE user_profiles
            SET bairro = :b, interests_json = :i, onboarding_completed = 1, updated_at = NOW()
            WHERE user_id = :u',
        );
        $stmt->execute([
            ':u' => $userId,
            ':b' => $bairro,
            ':i' => json_encode(array_values($interests), JSON_UNESCAPED_UNICODE),
        ]);

        return $this->getByUserId($userId);
    }
}

