<?php

declare(strict_types=1);

namespace ConectaBambui\Services;

use ConectaBambui\Repositories\NotificationRepository;

final class NotificationService
{
    public function __construct(
        private readonly NotificationRepository $notifications,
    ) {}

    public function listForUser(string $userId, int $page, int $pageSize): array
    {
        $res = $this->notifications->listForUser($userId, $page, $pageSize);
        $items = array_map(static function (array $n): array {
            $payload = json_decode((string) $n['payload_json'], true);
            if (!is_array($payload)) {
                $payload = [];
            }
            return [
                'id' => (string) $n['id'],
                'type' => (string) $n['type'],
                'payload' => $payload,
                'readAt' => $n['read_at'],
                'createdAt' => (string) $n['created_at'],
            ];
        }, $res['items']);

        return ['items' => $items, 'total' => (int) $res['total']];
    }
}

