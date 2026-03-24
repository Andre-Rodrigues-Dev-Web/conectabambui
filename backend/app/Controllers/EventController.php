<?php

declare(strict_types=1);

namespace ConectaBambui\Controllers;

use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Services\EventService;
use ConectaBambui\Validators\Validator;

final class EventController
{
    public function __construct(
        private readonly EventService $events,
    ) {}

    public function list(Request $request): void
    {
        $page = Validator::intQuery($request->query, 'page', 1, 1, 1000000);
        $pageSize = Validator::intQuery($request->query, 'pageSize', 20, 1, 50);
        $data = $this->events->listUpcoming($page, $pageSize);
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
        $title = Validator::requiredString($input, 'title', 2, 160);
        $startsAt = Validator::requiredString($input, 'startsAt', 10, 40);
        if ($title === null || $startsAt === null) {
            Response::error(422, 'VALIDATION_ERROR', 'Dados inválidos');
            return;
        }

        try {
            $starts = (new \DateTimeImmutable($startsAt))->format('Y-m-d H:i:s');
        } catch (\Throwable $e) {
            Response::error(422, 'VALIDATION_ERROR', 'Data inicial inválida');
            return;
        }

        $ends = null;
        if (isset($input['endsAt']) && is_string($input['endsAt']) && trim($input['endsAt']) !== '') {
            try {
                $ends = (new \DateTimeImmutable($input['endsAt']))->format('Y-m-d H:i:s');
            } catch (\Throwable $e) {
                Response::error(422, 'VALIDATION_ERROR', 'Data final inválida');
                return;
            }
        }

        $description = isset($input['description']) && is_string($input['description']) ? trim($input['description']) : null;
        $location = isset($input['location']) && is_string($input['location']) ? trim($input['location']) : null;
        $visibility = Validator::requiredString($input, 'visibility', 2, 20) ?? 'public';
        if (!in_array($visibility, ['public', 'private'], true)) {
            $visibility = 'public';
        }

        $event = $this->events->create($userId, [
            'title' => $title,
            'description' => $description,
            'starts_at' => $starts,
            'ends_at' => $ends,
            'location' => $location,
            'visibility' => $visibility,
        ]);

        Response::created(['event' => $event]);
    }
}

