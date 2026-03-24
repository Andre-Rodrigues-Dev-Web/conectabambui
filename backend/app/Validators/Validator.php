<?php

declare(strict_types=1);

namespace ConectaBambui\Validators;

final class Validator
{
    public static function requiredString(array $input, string $key, int $min = 1, int $max = 255): ?string
    {
        $value = $input[$key] ?? null;
        if (!is_string($value)) {
            return null;
        }
        $value = trim($value);
        if (mb_strlen($value) < $min || mb_strlen($value) > $max) {
            return null;
        }
        return $value;
    }

    public static function email(array $input, string $key): ?string
    {
        $value = self::requiredString($input, $key, 3, 255);
        if ($value === null) {
            return null;
        }
        $value = mb_strtolower($value);
        if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
            return null;
        }
        return $value;
    }

    public static function intQuery(array $query, string $key, int $default, int $min, int $max): int
    {
        $value = $query[$key] ?? null;
        if ($value === null) {
            return $default;
        }
        if (is_string($value) && $value !== '' && ctype_digit($value)) {
            $value = (int) $value;
        }
        if (!is_int($value)) {
            return $default;
        }
        if ($value < $min) {
            return $min;
        }
        if ($value > $max) {
            return $max;
        }
        return $value;
    }
}
