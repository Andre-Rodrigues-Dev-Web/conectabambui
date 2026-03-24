<?php

declare(strict_types=1);

namespace ConectaBambui\Middleware;

use ConectaBambui\Helpers\Database;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use PDO;

final class RateLimitMiddleware
{
    public function __construct(
        private readonly int $limit,
        private readonly int $windowSeconds,
        private readonly string $scope,
    ) {}

    public function __invoke(Request $request, array $_params, callable $next): void
    {
        $pdo = Database::pdo();

        $key = hash('sha256', $this->scope . '|' . $request->ip);
        $now = time();
        $windowStart = $now - ($now % $this->windowSeconds);

        $pdo->beginTransaction();
        $stmt = $pdo->prepare('SELECT window_start, hits FROM rate_limits WHERE rate_key = :k FOR UPDATE');
        $stmt->execute([':k' => $key]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;

        if ($row === null || (int) $row['window_start'] !== $windowStart) {
            $stmt = $pdo->prepare(
                'INSERT INTO rate_limits (rate_key, scope, window_start, hits, updated_at) VALUES (:k,:s,:ws,1,NOW())
                ON DUPLICATE KEY UPDATE scope = VALUES(scope), window_start = VALUES(window_start), hits = 1, updated_at = NOW()',
            );
            $stmt->execute([':k' => $key, ':s' => $this->scope, ':ws' => $windowStart]);
            $hits = 1;
        } else {
            $hits = (int) $row['hits'] + 1;
            $stmt = $pdo->prepare('UPDATE rate_limits SET hits = :h, updated_at = NOW() WHERE rate_key = :k');
            $stmt->execute([':h' => $hits, ':k' => $key]);
        }

        $pdo->commit();

        header('X-RateLimit-Limit: ' . $this->limit);
        header('X-RateLimit-Remaining: ' . max(0, $this->limit - $hits));

        if ($hits > $this->limit) {
            Response::error(429, 'RATE_LIMITED', 'Muitas requisições. Tente novamente em instantes.');
            return;
        }

        $next();
    }
}

