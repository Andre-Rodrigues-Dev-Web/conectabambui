<?php

declare(strict_types=1);

namespace ConectaBambui\Repositories;

use ConectaBambui\Helpers\Database;
use PDO;

final class NotificationRepository
{
    public function listForUser(string $userId, int $page, int $pageSize): array
    {
        $offset = ($page - 1) * $pageSize;
        $stmt = Database::pdo()->prepare(
            'SELECT id, type, payload_json, read_at, created_at
             FROM notifications
             WHERE user_id = :u
             ORDER BY created_at DESC
             LIMIT :limit OFFSET :offset',
        );
        $stmt->bindValue(':u', $userId, PDO::PARAM_STR);
        $stmt->bindValue(':limit', $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $countStmt = Database::pdo()->prepare('SELECT COUNT(*) FROM notifications WHERE user_id = :u');
        $countStmt->execute([':u' => $userId]);
        $total = (int) $countStmt->fetchColumn();

        return ['items' => $items, 'total' => $total];
    }
}

