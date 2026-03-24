<?php

declare(strict_types=1);

namespace ConectaBambui\Services;

use ConectaBambui\Repositories\NewsRepository;

final class NewsService
{
    public function __construct(
        private readonly NewsRepository $news,
    ) {}

    public function list(int $page, int $pageSize): array
    {
        $res = $this->news->listPublished($page, $pageSize);
        $items = array_map(static function (array $n): array {
            return [
                'id' => (string) $n['id'],
                'title' => (string) $n['title'],
                'content' => (string) $n['content'],
                'publishedAt' => (string) $n['published_at'],
                'author' => [
                    'id' => (string) $n['author_id'],
                    'name' => (string) $n['author_name'],
                    'handle' => (string) $n['author_handle'],
                ],
                'category' => $n['category_id'] ? [
                    'id' => (string) $n['category_id'],
                    'name' => (string) $n['category_name'],
                    'slug' => (string) $n['category_slug'],
                ] : null,
            ];
        }, $res['items']);

        return ['items' => $items, 'total' => (int) $res['total']];
    }

    public function create(string $authorId, array $input): array
    {
        $row = $this->news->create($authorId, $input);
        return [
            'id' => (string) $row['id'],
            'title' => (string) $row['title'],
            'content' => (string) $row['content'],
            'publishedAt' => (string) $row['published_at'],
            'status' => (string) $row['status'],
            'createdAt' => (string) $row['created_at'],
        ];
    }
}

