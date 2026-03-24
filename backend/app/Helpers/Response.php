<?php

declare(strict_types=1);

namespace ConectaBambui\Helpers;

final class Response
{
    public static function json(int $status, array $payload): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');

        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    public static function ok(array $data = [], array $meta = []): void
    {
        $payload = ['ok' => true, 'data' => $data];
        if ($meta !== []) {
            $payload['meta'] = $meta;
        }

        self::json(200, $payload);
    }

    public static function created(array $data = [], array $meta = []): void
    {
        $payload = ['ok' => true, 'data' => $data];
        if ($meta !== []) {
            $payload['meta'] = $meta;
        }

        self::json(201, $payload);
    }

    public static function error(int $status, string $code, string $message, mixed $details = null): void
    {
        $payload = [
            'ok' => false,
            'error' => [
                'code' => $code,
                'message' => $message,
            ],
        ];
        if ($details !== null) {
            $payload['error']['details'] = $details;
        }

        self::json($status, $payload);
    }
}

