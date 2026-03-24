<?php

declare(strict_types=1);

namespace ConectaBambui\Controllers;

use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Services\FeedService;
use ConectaBambui\Validators\Validator;

final class FeedController
{
    public function __construct(
        private readonly FeedService $feed,
    ) {}

    public function list(Request $request): void
    {
        $cursor = $request->query['cursor'] ?? null;
        if ($cursor !== null && !is_string($cursor)) {
            Response::error(422, 'VALIDATION_ERROR', 'Cursor inválido');
            return;
        }

        $pageSize = 10;
        $data = $this->feed->list($cursor, $pageSize);
        Response::ok($data);
    }

    public function createPost(Request $request): void
    {
        $userId = AuthContext::userId();
        if ($userId === null) {
            Response::error(401, 'UNAUTHENTICATED', 'Token ausente');
            return;
        }

        $input = $request->json ?? [];
        $content = Validator::requiredString($input, 'content', 1, 5000);
        if ($content === null) {
            Response::error(422, 'VALIDATION_ERROR', 'Conteúdo inválido');
            return;
        }

        $post = $this->feed->createPost($userId, $content);
        Response::created(['post' => $post]);
    }
}

