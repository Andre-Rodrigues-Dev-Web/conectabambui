<?php

declare(strict_types=1);

namespace ConectaBambui\Repositories;

use ConectaBambui\Helpers\Database;

final class AdminRepository
{
    public function metrics(): array
    {
        $pdo = Database::pdo();
        $users = (int) $pdo->query('SELECT COUNT(*) FROM users WHERE deleted_at IS NULL')->fetchColumn();
        $posts = (int) $pdo->query('SELECT COUNT(*) FROM posts WHERE deleted_at IS NULL')->fetchColumn();
        $groups = (int) $pdo->query('SELECT COUNT(*) FROM `groups` WHERE deleted_at IS NULL')->fetchColumn();
        $items = (int) $pdo->query('SELECT COUNT(*) FROM marketplace_items WHERE deleted_at IS NULL')->fetchColumn();

        return [
            'users' => $users,
            'posts' => $posts,
            'groups' => $groups,
            'marketplaceItems' => $items,
        ];
    }
}

