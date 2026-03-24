<?php

declare(strict_types=1);

namespace ConectaBambui\Repositories;

use ConectaBambui\Helpers\Database;
use ConectaBambui\Helpers\Uuid;
use PDO;

final class NewsRepository
{
    public function listPublished(int $page, int $pageSize): array
    {
        $offset = ($page - 1) * $pageSize;
        $stmt = Database::pdo()->prepare(
            'SELECT n.id, n.title, n.content, n.published_at, n.status, n.created_at,
                    u.id as author_id, u.name as author_name, u.handle as author_handle,
                    c.id as category_id, c.name as category_name, c.slug as category_slug
             FROM news n
             INNER JOIN users u ON u.id = n.author_user_id
             LEFT JOIN news_categories c ON c.id = n.category_id
             WHERE n.deleted_at IS NULL AND n.status = :status
             ORDER BY n.published_at DESC
             LIMIT :limit OFFSET :offset',
        );
        $stmt->bindValue(':status', 'published', PDO::PARAM_STR);
        $stmt->bindValue(':limit', $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $countStmt = Database::pdo()->prepare('SELECT COUNT(*) FROM news WHERE deleted_at IS NULL AND status = :status');
        $countStmt->execute([':status' => 'published']);
        $total = (int) $countStmt->fetchColumn();

        return ['items' => $items, 'total' => $total];
    }

    public function create(string $authorId, array $input): array
    {
        $id = Uuid::v4();
        $stmt = Database::pdo()->prepare(
            'INSERT INTO news (id, author_user_id, category_id, title, content, status, published_at, created_at, updated_at)
             VALUES (:id,:u,:c,:t,:ct,:st,:p,NOW(),NOW())',
        );
        $stmt->execute([
            ':id' => $id,
            ':u' => $authorId,
            ':c' => $input['category_id'],
            ':t' => $input['title'],
            ':ct' => $input['content'],
            ':st' => $input['status'],
            ':p' => $input['published_at'],
        ]);

        $stmt = Database::pdo()->prepare('SELECT id, title, content, published_at, status, created_at FROM news WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $id]);
        return (array) $stmt->fetch(PDO::FETCH_ASSOC);
    }
}

