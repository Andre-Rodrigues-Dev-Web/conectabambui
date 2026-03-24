<?php

declare(strict_types=1);

namespace ConectaBambui\Controllers;

use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Services\NotificationService;
use ConectaBambui\Validators\Validator;

final class NotificationController
{
    public function __construct(
        private readonly NotificationService $notifications,
    ) {}

    public function list(Request $request): void
    {
        $userId = AuthContext::userId();
        if ($userId === null) {
            Response::error(401, 'UNAUTHENTICATED', 'Token ausente');
            return;
        }

        $page = Validator::intQuery($request->query, 'page', 1, 1, 1000000);
        $pageSize = Validator::intQuery($request->query, 'pageSize', 20, 1, 50);
        $data = $this->notifications->listForUser($userId, $page, $pageSize);
        Response::ok($data, ['page' => $page, 'pageSize' => $pageSize, 'total' => $data['total']]);
    }
}

