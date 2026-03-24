<?php

declare(strict_types=1);

namespace ConectaBambui\Repositories;

use ConectaBambui\Helpers\Database;
use ConectaBambui\Helpers\Uuid;
use PDO;

final class PostRepository
{
    public function create(string $authorId, string $content): array
    {
        $id = Uuid::v4();
        $stmt = Database::pdo()->prepare(
            'INSERT INTO posts (id, author_id, content, visibility, created_at, updated_at)
            VALUES (:id,:a,:c,:v,NOW(),NOW())',
        );
        $stmt->execute([
            ':id' => $id,
            ':a' => $authorId,
            ':c' => $content,
            ':v' => 'public',
        ]);

        return $this->findById($id);
    }

    public function findById(string $id): array
    {
        $stmt = Database::pdo()->prepare(
            'SELECT p.id, p.content, p.created_at, u.id as author_id, u.name as author_name, u.handle as author_handle
            FROM posts p
            INNER JOIN users u ON u.id = p.author_id
            WHERE p.id = :id AND p.deleted_at IS NULL
            LIMIT 1',
        );
        $stmt->execute([':id' => $id]);
        return (array) $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function listFeed(?string $cursor, int $pageSize): array
    {
        $params = [':limit' => $pageSize + 1];
        $where = 'p.deleted_at IS NULL';

        if ($cursor) {
            [$createdAt, $id] = $this->decodeCursor($cursor);
            $where .= ' AND (p.created_at < :c OR (p.created_at = :c AND p.id < :id))';
            $params[':c'] = $createdAt;
            $params[':id'] = $id;
        }

        $sql = '
            SELECT
              p.id,
              p.content,
              p.created_at,
              u.id as author_id,
              u.name as author_name,
              u.handle as author_handle,
              (
                SELECT COUNT(*) FROM post_reactions pr WHERE pr.post_id = p.id
              ) as reactions_count,
              (
                SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id AND c.deleted_at IS NULL
              ) as comments_count
            FROM posts p
            INNER JOIN users u ON u.id = p.author_id
            WHERE ' . $where . '
            ORDER BY p.created_at DESC, p.id DESC
            LIMIT :limit
        ';

        $stmt = Database::pdo()->prepare($sql);
        foreach ($params as $k => $v) {
            $stmt->bindValue($k, $v, $k === ':limit' ? PDO::PARAM_INT : PDO::PARAM_STR);
        }
        $stmt->execute();
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $hasMore = count($rows) > $pageSize;
        if ($hasMore) {
            $rows = array_slice($rows, 0, $pageSize);
        }

        $nextCursor = null;
        if ($hasMore && $rows !== []) {
            $last = $rows[array_key_last($rows)];
            $nextCursor = $this->encodeCursor((string) $last['created_at'], (string) $last['id']);
        }

        return ['items' => $rows, 'nextCursor' => $nextCursor];
    }

    private function encodeCursor(string $createdAt, string $id): string
    {
        return rtrim(strtr(base64_encode($createdAt . '|' . $id), '+/', '-_'), '=');
    }

    private function decodeCursor(string $cursor): array
    {
        $remainder = strlen($cursor) % 4;
        if ($remainder > 0) {
            $cursor .= str_repeat('=', 4 - $remainder);
        }
        $raw = base64_decode(strtr($cursor, '-_', '+/'), true);
        if ($raw === false) {
            throw new \RuntimeException('Cursor inválido');
        }
        $parts = explode('|', $raw);
        if (count($parts) !== 2) {
            throw new \RuntimeException('Cursor inválido');
        }
        return [$parts[0], $parts[1]];
    }
}

