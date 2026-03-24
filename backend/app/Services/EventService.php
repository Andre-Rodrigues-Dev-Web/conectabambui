<?php

declare(strict_types=1);

namespace ConectaBambui\Services;

use ConectaBambui\Repositories\EventRepository;

final class EventService
{
    public function __construct(
        private readonly EventRepository $events,
    ) {}

    public function listUpcoming(int $page, int $pageSize): array
    {
        $res = $this->events->listUpcoming($page, $pageSize);
        $items = array_map(static fn (array $e) => [
            'id' => (string) $e['id'],
            'title' => (string) $e['title'],
            'description' => $e['description'],
            'startsAt' => (string) $e['starts_at'],
            'endsAt' => $e['ends_at'],
            'location' => $e['location'],
            'visibility' => (string) $e['visibility'],
            'createdBy' => (string) $e['created_by'],
            'createdAt' => (string) $e['created_at'],
        ], $res['items']);

        return ['items' => $items, 'total' => (int) $res['total']];
    }

    public function create(string $creatorId, array $input): array
    {
        $e = $this->events->create($creatorId, $input);
        return [
            'id' => (string) $e['id'],
            'title' => (string) $e['title'],
            'description' => $e['description'],
            'startsAt' => (string) $e['starts_at'],
            'endsAt' => $e['ends_at'],
            'location' => $e['location'],
            'visibility' => (string) $e['visibility'],
            'createdBy' => (string) $e['created_by'],
            'createdAt' => (string) $e['created_at'],
        ];
    }
}

