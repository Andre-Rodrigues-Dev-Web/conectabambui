<?php

declare(strict_types=1);

namespace ConectaBambui\Repositories;

use ConectaBambui\Helpers\Database;
use ConectaBambui\Helpers\Uuid;
use PDO;

final class EventRepository
{
    public function listUpcoming(int $page, int $pageSize): array
    {
        $offset = ($page - 1) * $pageSize;
        $stmt = Database::pdo()->prepare(
            'SELECT id, title, description, starts_at, ends_at, location, visibility, created_by, created_at
             FROM events
             WHERE deleted_at IS NULL AND starts_at >= NOW()
             ORDER BY starts_at ASC
             LIMIT :limit OFFSET :offset',
        );
        $stmt->bindValue(':limit', $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $countStmt = Database::pdo()->query('SELECT COUNT(*) FROM events WHERE deleted_at IS NULL AND starts_at >= NOW()');
        $total = (int) $countStmt->fetchColumn();

        return ['items' => $items, 'total' => $total];
    }

    public function create(string $creatorId, array $input): array
    {
        $id = Uuid::v4();
        $stmt = Database::pdo()->prepare(
            'INSERT INTO events (id, created_by, title, description, starts_at, ends_at, location, visibility, created_at, updated_at)
             VALUES (:id,:u,:t,:d,:s,:e,:l,:v,NOW(),NOW())',
        );
        $stmt->execute([
            ':id' => $id,
            ':u' => $creatorId,
            ':t' => $input['title'],
            ':d' => $input['description'],
            ':s' => $input['starts_at'],
            ':e' => $input['ends_at'],
            ':l' => $input['location'],
            ':v' => $input['visibility'],
        ]);

        $stmt = Database::pdo()->prepare('SELECT id, title, description, starts_at, ends_at, location, visibility, created_by, created_at FROM events WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $id]);
        return (array) $stmt->fetch(PDO::FETCH_ASSOC);
    }
}

