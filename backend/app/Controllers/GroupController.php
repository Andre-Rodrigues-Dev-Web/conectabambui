<?php

declare(strict_types=1);

namespace ConectaBambui\Controllers;

use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Services\GroupService;
use ConectaBambui\Validators\Validator;

final class GroupController
{
    public function __construct(
        private readonly GroupService $groups,
    ) {}

    public function list(Request $request): void
    {
        $page = Validator::intQuery($request->query, 'page', 1, 1, 1000000);
        $pageSize = Validator::intQuery($request->query, 'pageSize', 20, 1, 50);
        $data = $this->groups->list($page, $pageSize);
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
        $name = Validator::requiredString($input, 'name', 2, 160);
        $description = isset($input['description']) && is_string($input['description']) ? trim($input['description']) : null;
        $visibility = Validator::requiredString($input, 'visibility', 2, 20) ?? 'public';
        if ($name === null) {
            Response::error(422, 'VALIDATION_ERROR', 'Dados inválidos');
            return;
        }
        if (!in_array($visibility, ['public', 'private'], true)) {
            $visibility = 'public';
        }

        $group = $this->groups->create($userId, $name, $description, $visibility);
        Response::created(['group' => $group]);
    }
}

