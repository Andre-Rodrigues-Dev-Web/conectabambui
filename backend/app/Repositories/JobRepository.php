<?php

declare(strict_types=1);

namespace ConectaBambui\Repositories;

use ConectaBambui\Helpers\Database;
use ConectaBambui\Helpers\Uuid;
use PDO;

final class JobRepository
{
    public function listActive(int $page, int $pageSize): array
    {
        $offset = ($page - 1) * $pageSize;
        $stmt = Database::pdo()->prepare(
            'SELECT j.id, j.title, j.description, j.location, j.type, j.status, j.created_at,
                    u.id as author_id, u.name as author_name, u.handle as author_handle
             FROM jobs j
             INNER JOIN users u ON u.id = j.created_by
             WHERE j.deleted_at IS NULL AND j.status = :st
             ORDER BY j.created_at DESC
             LIMIT :limit OFFSET :offset',
        );
        $stmt->bindValue(':st', 'active', PDO::PARAM_STR);
        $stmt->bindValue(':limit', $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $countStmt = Database::pdo()->prepare('SELECT COUNT(*) FROM jobs WHERE deleted_at IS NULL AND status = :st');
        $countStmt->execute([':st' => 'active']);
        $total = (int) $countStmt->fetchColumn();

        return ['items' => $items, 'total' => $total];
    }

    public function create(string $creatorId, array $input): array
    {
        $id = Uuid::v4();
        $stmt = Database::pdo()->prepare(
            'INSERT INTO jobs (id, created_by, title, description, location, type, status, created_at, updated_at)
             VALUES (:id,:u,:t,:d,:l,:ty,:st,NOW(),NOW())',
        );
        $stmt->execute([
            ':id' => $id,
            ':u' => $creatorId,
            ':t' => $input['title'],
            ':d' => $input['description'],
            ':l' => $input['location'],
            ':ty' => $input['type'],
            ':st' => 'active',
        ]);

        $stmt = Database::pdo()->prepare('SELECT id, title, description, location, type, status, created_at FROM jobs WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $id]);
        return (array) $stmt->fetch(PDO::FETCH_ASSOC);
    }
}

