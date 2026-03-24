<?php

declare(strict_types=1);

namespace ConectaBambui\Services;

use ConectaBambui\Repositories\AdminRepository;

final class AdminService
{
    public function __construct(
        private readonly AdminRepository $admin,
    ) {}

    public function metrics(): array
    {
        return $this->admin->metrics();
    }
}

