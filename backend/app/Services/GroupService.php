<?php

declare(strict_types=1);

namespace ConectaBambui\Services;

use ConectaBambui\Repositories\GroupRepository;

final class GroupService
{
    public function __construct(
        private readonly GroupRepository $groups,
    ) {}

    public function list(int $page, int $pageSize): array
    {
        $res = $this->groups->list($page, $pageSize);
        return [
            'items' => array_map(static fn (array $g) => [
                'id' => (string) $g['id'],
                'name' => (string) $g['name'],
                'description' => $g['description'],
                'visibility' => (string) $g['visibility'],
                'createdBy' => (string) $g['created_by'],
                'createdAt' => (string) $g['created_at'],
            ], $res['items']),
            'total' => (int) $res['total'],
        ];
    }

    public function create(string $creatorId, string $name, ?string $description, string $visibility): array
    {
        $g = $this->groups->create($creatorId, $name, $description, $visibility);
        return [
            'id' => (string) $g['id'],
            'name' => (string) $g['name'],
            'description' => $g['description'],
            'visibility' => (string) $g['visibility'],
            'createdBy' => (string) $g['created_by'],
            'createdAt' => (string) $g['created_at'],
        ];
    }
}

