<?php

declare(strict_types=1);

namespace ConectaBambui\Controllers;

use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Services\AdminService;

final class AdminController
{
    public function __construct(
        private readonly AdminService $admin,
    ) {}

    public function metrics(Request $_request): void
    {
        Response::ok(['metrics' => $this->admin->metrics()]);
    }
}

