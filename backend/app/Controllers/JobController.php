<?php

declare(strict_types=1);

namespace ConectaBambui\Controllers;

use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Services\JobService;
use ConectaBambui\Validators\Validator;

final class JobController
{
    public function __construct(
        private readonly JobService $jobs,
    ) {}

    public function list(Request $request): void
    {
        $page = Validator::intQuery($request->query, 'page', 1, 1, 1000000);
        $pageSize = Validator::intQuery($request->query, 'pageSize', 20, 1, 50);
        $data = $this->jobs->list($page, $pageSize);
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
        $title = Validator::requiredString($input, 'title', 5, 160);
        if ($title === null) {
            Response::error(422, 'VALIDATION_ERROR', 'Título inválido');
            return;
        }

        $description = isset($input['description']) && is_string($input['description']) ? trim($input['description']) : null;
        $location = isset($input['location']) && is_string($input['location']) ? trim($input['location']) : null;
        $type = isset($input['type']) && is_string($input['type']) ? trim($input['type']) : null;

        $job = $this->jobs->create($userId, [
            'title' => $title,
            'description' => $description,
            'location' => $location,
            'type' => $type,
        ]);

        Response::created(['job' => $job]);
    }
}

