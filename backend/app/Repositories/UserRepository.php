<?php

declare(strict_types=1);

namespace ConectaBambui\Repositories;

use ConectaBambui\Helpers\Database;
use ConectaBambui\Helpers\Uuid;
use PDO;

final class UserRepository
{
    public function findById(string $id): ?array
    {
        $stmt = Database::pdo()->prepare('SELECT id, name, email, phone, handle, password_hash, status, created_at FROM users WHERE id = :id AND deleted_at IS NULL LIMIT 1');
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
        return $row ?: null;
    }

    public function findByLogin(string $login): ?array
    {
        $stmt = Database::pdo()->prepare(
            'SELECT id, name, email, phone, handle, password_hash, status, created_at
            FROM users
            WHERE deleted_at IS NULL AND (email = :email OR handle = :handle OR phone = :phone)
            LIMIT 1',
        );
        $stmt->execute([
            ':email' => $login,
            ':handle' => $login,
            ':phone' => $login,
        ]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
        return $row ?: null;
    }

    public function create(array $input): array
    {
        $id = Uuid::v4();
        $handle = $input['handle'] ?? $this->generateHandle($input['name']);

        $stmt = Database::pdo()->prepare(
            'INSERT INTO users (id, name, email, phone, handle, password_hash, status, email_verified_at, created_at, updated_at)
            VALUES (:id,:name,:email,:phone,:handle,:ph,:status,NULL,NOW(),NOW())',
        );
        $stmt->execute([
            ':id' => $id,
            ':name' => $input['name'],
            ':email' => $input['email'],
            ':phone' => $input['phone'],
            ':handle' => $handle,
            ':ph' => $input['password_hash'],
            ':status' => 'active',
        ]);

        return [
            'id' => $id,
            'name' => $input['name'],
            'email' => $input['email'],
            'phone' => $input['phone'],
            'handle' => $handle,
            'status' => 'active',
        ];
    }

    public function ensureDefaultRole(string $userId): void
    {
        $pdo = Database::pdo();
        $pdo->beginTransaction();

        $roleId = $this->ensureRole('user', 'Usuário');
        $stmt = $pdo->prepare('INSERT IGNORE INTO user_roles (user_id, role_id, created_at) VALUES (:u,:r,NOW())');
        $stmt->execute([':u' => $userId, ':r' => $roleId]);

        $pdo->commit();
    }

    public function getRoles(string $userId): array
    {
        $stmt = Database::pdo()->prepare(
            'SELECT r.slug
            FROM roles r
            INNER JOIN user_roles ur ON ur.role_id = r.id
            WHERE ur.user_id = :u
            ORDER BY r.slug ASC',
        );
        $stmt->execute([':u' => $userId]);
        return array_map(static fn (array $r) => (string) $r['slug'], $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    private function ensureRole(string $slug, string $name): string
    {
        $pdo = Database::pdo();
        $stmt = $pdo->prepare('SELECT id FROM roles WHERE slug = :s LIMIT 1');
        $stmt->execute([':s' => $slug]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
        if ($row) {
            return (string) $row['id'];
        }

        $id = Uuid::v4();
        $stmt = $pdo->prepare('INSERT INTO roles (id, slug, name, created_at, updated_at) VALUES (:id,:s,:n,NOW(),NOW())');
        $stmt->execute([':id' => $id, ':s' => $slug, ':n' => $name]);
        return $id;
    }

    private function generateHandle(string $name): string
    {
        $base = mb_strtolower(trim($name));
        $base = preg_replace('/[^a-z0-9]+/u', '.', $base) ?: 'usuario';
        $base = trim($base, '.');
        $base = substr($base, 0, 24);

        $handle = $base;
        $pdo = Database::pdo();
        $i = 0;
        while (true) {
            $stmt = $pdo->prepare('SELECT 1 FROM users WHERE handle = :h LIMIT 1');
            $stmt->execute([':h' => $handle]);
            if (!$stmt->fetchColumn()) {
                return $handle;
            }
            $i++;
            $handle = substr($base, 0, 20) . '.' . (string) $i;
        }
    }
}
