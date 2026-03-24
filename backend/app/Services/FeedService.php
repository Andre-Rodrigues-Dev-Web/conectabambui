<?php

declare(strict_types=1);

namespace ConectaBambui\Services;

use ConectaBambui\Repositories\PostRepository;

final class FeedService
{
    public function __construct(
        private readonly PostRepository $posts,
    ) {}

    public function list(?string $cursor, int $pageSize): array
    {
        $res = $this->posts->listFeed($cursor, $pageSize);
        $items = array_map(static function (array $row): array {
            return [
                'id' => (string) $row['id'],
                'content' => (string) $row['content'],
                'createdAt' => (string) $row['created_at'],
                'author' => [
                    'id' => (string) $row['author_id'],
                    'name' => (string) $row['author_name'],
                    'handle' => (string) $row['author_handle'],
                ],
                'stats' => [
                    'reactions' => (int) $row['reactions_count'],
                    'comments' => (int) $row['comments_count'],
                ],
            ];
        }, $res['items']);

        return ['items' => $items, 'nextCursor' => $res['nextCursor']];
    }

    public function createPost(string $authorId, string $content): array
    {
        $row = $this->posts->create($authorId, $content);
        return [
            'id' => (string) $row['id'],
            'content' => (string) $row['content'],
            'createdAt' => (string) $row['created_at'],
            'author' => [
                'id' => (string) $row['author_id'],
                'name' => (string) $row['author_name'],
                'handle' => (string) $row['author_handle'],
            ],
            'stats' => [
                'reactions' => 0,
                'comments' => 0,
            ],
        ];
    }
}

