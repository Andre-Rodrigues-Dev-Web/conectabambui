<?php

declare(strict_types=1);

namespace ConectaBambui\Services;

use ConectaBambui\Repositories\MarketplaceRepository;

final class MarketplaceService
{
    public function __construct(
        private readonly MarketplaceRepository $marketplace,
    ) {}

    public function listCategories(): array
    {
        $items = $this->marketplace->listCategories();
        return [
            'items' => array_map(static fn (array $c) => [
                'id' => (string) $c['id'],
                'name' => (string) $c['name'],
                'slug' => (string) $c['slug'],
            ], $items),
        ];
    }

    public function listItems(int $page, int $pageSize): array
    {
        $res = $this->marketplace->listItems($page, $pageSize);
        $items = array_map(static function (array $i): array {
            return [
                'id' => (string) $i['id'],
                'title' => (string) $i['title'],
                'description' => $i['description'],
                'priceCents' => $i['price_cents'] !== null ? (int) $i['price_cents'] : null,
                'currency' => (string) $i['currency'],
                'location' => $i['location'],
                'status' => (string) $i['status'],
                'createdAt' => (string) $i['created_at'],
                'category' => $i['category_id'] ? [
                    'id' => (string) $i['category_id'],
                    'name' => (string) $i['category_name'],
                    'slug' => (string) $i['category_slug'],
                ] : null,
                'seller' => [
                    'id' => (string) $i['seller_id'],
                    'name' => (string) $i['seller_name'],
                    'handle' => (string) $i['seller_handle'],
                ],
            ];
        }, $res['items']);

        return ['items' => $items, 'total' => (int) $res['total']];
    }

    public function createItem(string $sellerId, array $input): array
    {
        $row = $this->marketplace->createItem($sellerId, $input);
        return [
            'id' => (string) $row['id'],
            'title' => (string) $row['title'],
            'description' => $row['description'],
            'priceCents' => $row['price_cents'] !== null ? (int) $row['price_cents'] : null,
            'currency' => (string) $row['currency'],
            'location' => $row['location'],
            'status' => (string) $row['status'],
            'createdAt' => (string) $row['created_at'],
            'category' => $row['category_id'] ? [
                'id' => (string) $row['category_id'],
                'name' => (string) $row['category_name'],
                'slug' => (string) $row['category_slug'],
            ] : null,
        ];
    }
}

