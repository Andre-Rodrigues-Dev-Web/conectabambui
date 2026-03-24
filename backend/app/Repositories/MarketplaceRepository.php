<?php

declare(strict_types=1);

namespace ConectaBambui\Repositories;

use ConectaBambui\Helpers\Database;
use ConectaBambui\Helpers\Uuid;
use PDO;

final class MarketplaceRepository
{
    public function listCategories(): array
    {
        $stmt = Database::pdo()->query('SELECT id, name, slug FROM marketplace_categories ORDER BY name ASC');
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function listItems(int $page, int $pageSize): array
    {
        $offset = ($page - 1) * $pageSize;
        $stmt = Database::pdo()->prepare(
            'SELECT i.id, i.title, i.description, i.price_cents, i.currency, i.location, i.status, i.created_at,
                    c.id as category_id, c.name as category_name, c.slug as category_slug,
                    u.id as seller_id, u.name as seller_name, u.handle as seller_handle
             FROM marketplace_items i
             LEFT JOIN marketplace_categories c ON c.id = i.category_id
             INNER JOIN users u ON u.id = i.seller_user_id
             WHERE i.deleted_at IS NULL AND i.status = :status
             ORDER BY i.created_at DESC
             LIMIT :limit OFFSET :offset',
        );
        $stmt->bindValue(':status', 'active', PDO::PARAM_STR);
        $stmt->bindValue(':limit', $pageSize, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $countStmt = Database::pdo()->prepare('SELECT COUNT(*) FROM marketplace_items WHERE deleted_at IS NULL AND status = :status');
        $countStmt->execute([':status' => 'active']);
        $total = (int) $countStmt->fetchColumn();

        return ['items' => $items, 'total' => $total];
    }

    public function createItem(string $sellerId, array $input): array
    {
        $id = Uuid::v4();
        $stmt = Database::pdo()->prepare(
            'INSERT INTO marketplace_items
              (id, seller_user_id, category_id, title, description, price_cents, currency, condition_type, location, status, created_at, updated_at)
             VALUES
              (:id,:s,:c,:t,:d,:p,:cur,:cond,:loc,:st,NOW(),NOW())',
        );
        $stmt->execute([
            ':id' => $id,
            ':s' => $sellerId,
            ':c' => $input['category_id'],
            ':t' => $input['title'],
            ':d' => $input['description'],
            ':p' => $input['price_cents'],
            ':cur' => $input['currency'],
            ':cond' => $input['condition_type'],
            ':loc' => $input['location'],
            ':st' => 'active',
        ]);

        $stmt = Database::pdo()->prepare(
            'SELECT i.id, i.title, i.description, i.price_cents, i.currency, i.location, i.status, i.created_at,
                    c.id as category_id, c.name as category_name, c.slug as category_slug
             FROM marketplace_items i
             LEFT JOIN marketplace_categories c ON c.id = i.category_id
             WHERE i.id = :id LIMIT 1',
        );
        $stmt->execute([':id' => $id]);
        return (array) $stmt->fetch(PDO::FETCH_ASSOC);
    }
}

