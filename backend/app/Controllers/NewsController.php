<?php

declare(strict_types=1);

namespace ConectaBambui\Controllers;

use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Services\NewsService;
use ConectaBambui\Validators\Validator;

final class NewsController
{
    public function __construct(
        private readonly NewsService $news,
    ) {}

    public function list(Request $request): void
    {
        $page = Validator::intQuery($request->query, 'page', 1, 1, 1000000);
        $pageSize = Validator::intQuery($request->query, 'pageSize', 20, 1, 50);
        $data = $this->news->list($page, $pageSize);
        Response::ok($data, ['page' => $page, 'pageSize' => $pageSize, 'total' => $data['total']]);
    }

    public function create(Request $request): void
    {
        $userId = AuthContext::userId();
        if ($userId === null) {
            Response::error(401, 'UNAUTHENTICATED', 'Token ausente');
            return;
        }

        $input = $request->json ?? [];
        $title = Validator::requiredString($input, 'title', 5, 200);
        $content = Validator::requiredString($input, 'content', 20, 200000);
        if ($title === null || $content === null) {
            Response::error(422, 'VALIDATION_ERROR', 'Dados inválidos');
            return;
        }

        $categoryId = isset($input['categoryId']) && is_string($input['categoryId']) ? $input['categoryId'] : null;

        $news = $this->news->create($userId, [
            'title' => $title,
            'content' => $content,
            'category_id' => $categoryId,
            'status' => 'published',
            'published_at' => (new \DateTimeImmutable())->format('Y-m-d H:i:s'),
        ]);

        Response::created(['news' => $news]);
    }
}

