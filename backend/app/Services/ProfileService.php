<?php

declare(strict_types=1);

namespace ConectaBambui\Services;

use ConectaBambui\Repositories\ProfileRepository;

final class ProfileService
{
    public function __construct(
        private readonly ProfileRepository $profiles,
    ) {}

    public function getMe(string $userId): array
    {
        $row = $this->profiles->getByUserId($userId);
        if ($row === null) {
            throw new \RuntimeException('Perfil não encontrado');
        }

        return $this->mapProfile($row);
    }

    public function getByHandle(string $handle): array
    {
        $row = $this->profiles->getByHandle($handle);
        if ($row === null) {
            throw new \RuntimeException('Perfil não encontrado');
        }

        return $this->mapProfile($row);
    }

    public function completeOnboarding(string $userId, ?string $bairro, array $interests): array
    {
        $row = $this->profiles->completeOnboarding($userId, $bairro, $interests);
        if ($row === null) {
            throw new \RuntimeException('Perfil não encontrado');
        }

        return $this->mapProfile($row);
    }

    private function mapProfile(array $row): array
    {
        $interests = json_decode((string) ($row['interests_json'] ?? '[]'), true);
        if (!is_array($interests)) {
            $interests = [];
        }

        return [
            'userId' => (string) $row['user_id'],
            'handle' => (string) $row['handle'],
            'name' => (string) $row['name'],
            'bio' => $row['bio'],
            'city' => $row['city'],
            'bairro' => $row['bairro'],
            'profession' => $row['profession'],
            'interests' => array_values(array_filter($interests, static fn ($i) => is_string($i) && $i !== '')),
            'verified' => (bool) $row['verified'],
        ];
    }
}

