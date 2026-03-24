<?php

declare(strict_types=1);

namespace ConectaBambui\Helpers;

final class AuthContext
{
    private static ?string $userId = null;
    private static array $roles = [];

    public static function set(string $userId, array $roles): void
    {
        self::$userId = $userId;
        self::$roles = $roles;
    }

    public static function clear(): void
    {
        self::$userId = null;
        self::$roles = [];
    }

    public static function userId(): ?string
    {
        return self::$userId;
    }

    public static function roles(): array
    {
        return self::$roles;
    }

    public static function hasRole(string $role): bool
    {
        return in_array($role, self::$roles, true);
    }
}

