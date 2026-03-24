<?php

declare(strict_types=1);

namespace ConectaBambui\Helpers;

final class Request
{
    public function __construct(
        public readonly string $method,
        public readonly string $path,
        public readonly array $query,
        public readonly array $headers,
        public readonly ?array $json,
        public readonly string $ip,
        public readonly ?string $bearerToken,
    ) {}

    public static function fromGlobals(): self
    {
        $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
        $uri = (string) ($_SERVER['REQUEST_URI'] ?? '/');
        $path = parse_url($uri, PHP_URL_PATH) ?: '/';
        $path = self::normalizePath($path);
        $queryString = parse_url($uri, PHP_URL_QUERY) ?: '';
        parse_str($queryString, $query);

        $headers = self::headersFromGlobals();

        $raw = file_get_contents('php://input');
        $json = null;
        if (is_string($raw) && $raw !== '') {
            $decoded = json_decode($raw, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $json = $decoded;
            }
        }

        $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
        $auth = $headers['authorization'] ?? null;
        $bearerToken = null;
        if (is_string($auth) && preg_match('/^Bearer\\s+(.*)$/i', $auth, $m) === 1) {
            $bearerToken = trim($m[1]);
        }

        return new self($method, $path, $query, $headers, $json, $ip, $bearerToken);
    }

    private static function normalizePath(string $path): string
    {
        $path = $path === '' ? '/' : $path;

        $scriptName = (string) ($_SERVER['SCRIPT_NAME'] ?? '');
        $scriptName = $scriptName !== '' ? str_replace('\\', '/', $scriptName) : '';
        $baseDir = $scriptName !== '' ? rtrim(str_replace('\\', '/', dirname($scriptName)), '/') : '';

        if ($scriptName !== '' && str_starts_with($path, $scriptName)) {
            $rest = substr($path, strlen($scriptName));
            $path = $rest === '' ? '/' : $rest;
        } elseif ($baseDir !== '' && $baseDir !== '/' && str_starts_with($path, $baseDir)) {
            $rest = substr($path, strlen($baseDir));
            $path = $rest === '' ? '/' : $rest;
        }

        if ($path === '' || $path[0] !== '/') {
            $path = '/' . $path;
        }

        return $path;
    }

    private static function headersFromGlobals(): array
    {
        $headers = [];

        foreach ($_SERVER as $key => $value) {
            if (!is_string($value)) {
                continue;
            }

            if (str_starts_with($key, 'HTTP_')) {
                $name = str_replace('_', '-', strtolower(substr($key, 5)));
                $headers[$name] = $value;
                continue;
            }

            if (in_array($key, ['CONTENT_TYPE', 'CONTENT_LENGTH', 'CONTENT_MD5'], true)) {
                $name = str_replace('_', '-', strtolower($key));
                $headers[$name] = $value;
                continue;
            }

            if ($key === 'REDIRECT_HTTP_AUTHORIZATION' || $key === 'HTTP_AUTHORIZATION') {
                $headers['authorization'] = $value;
            }
        }

        if (function_exists('getallheaders')) {
            $allHeaders = getallheaders();
            if (is_array($allHeaders)) {
                foreach ($allHeaders as $name => $value) {
                    if (!is_string($name) || !is_string($value)) {
                        continue;
                    }
                    $headers[strtolower($name)] = $value;
                }
            }
        }

        return $headers;
    }
}
