<?php

declare(strict_types=1);

namespace ConectaBambui\Repositories;

use ConectaBambui\Helpers\Database;
use ConectaBambui\Helpers\Uuid;
use PDO;

final class GroupRepository
{
    public function list(int $page, int $pageSize): array
    {
        $offset = ($page - 1) * $pageSize;
        $stmt = Database::pdo()->prepare(
            'SELECT id, name, description, visibility, created_by, created_at
            FROM `groups`
            WHERE deleted_at IS NULL
            ORDER BY created_at DESC
            LIMIT :limit OFFSET :offset',
        );
        $stmt->bindValue(':limit', $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $count = (int) Database::pdo()->query('SELECT COUNT(*) FROM `groups` WHERE deleted_at IS NULL')->fetchColumn();

        return ['items' => $items, 'total' => $count];
    }

    public function create(string $creatorId, string $name, ?string $description, string $visibility): array
    {
        $id = Uuid::v4();
        $stmt = Database::pdo()->prepare(
            'INSERT INTO `groups` (id, name, description, visibility, created_by, created_at, updated_at)
            VALUES (:id,:n,:d,:v,:c,NOW(),NOW())',
        );
        $stmt->execute([
            ':id' => $id,
            ':n' => $name,
            ':d' => $description,
            ':v' => $visibility,
            ':c' => $creatorId,
        ]);

        $stmt = Database::pdo()->prepare('SELECT id, name, description, visibility, created_by, created_at FROM `groups` WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $id]);
        return (array) $stmt->fetch(PDO::FETCH_ASSOC);
    }
}

