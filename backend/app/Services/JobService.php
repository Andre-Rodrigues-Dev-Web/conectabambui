<?php

declare(strict_types=1);

namespace ConectaBambui\Services;

use ConectaBambui\Repositories\JobRepository;

final class JobService
{
    public function __construct(
        private readonly JobRepository $jobs,
    ) {}

    public function list(int $page, int $pageSize): array
    {
        $res = $this->jobs->listActive($page, $pageSize);
        $items = array_map(static fn (array $j) => [
            'id' => (string) $j['id'],
            'title' => (string) $j['title'],
            'description' => $j['description'],
            'location' => $j['location'],
            'type' => $j['type'],
            'createdAt' => (string) $j['created_at'],
            'createdBy' => [
                'id' => (string) $j['author_id'],
                'name' => (string) $j['author_name'],
                'handle' => (string) $j['author_handle'],
            ],
        ], $res['items']);

        return ['items' => $items, 'total' => (int) $res['total']];
    }

    public function create(string $creatorId, array $input): array
    {
        $j = $this->jobs->create($creatorId, $input);
        return [
            'id' => (string) $j['id'],
            'title' => (string) $j['title'],
            'description' => $j['description'],
            'location' => $j['location'],
            'type' => $j['type'],
            'status' => (string) $j['status'],
            'createdAt' => (string) $j['created_at'],
        ];
    }
}

