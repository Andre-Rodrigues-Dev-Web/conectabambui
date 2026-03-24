<?php

declare(strict_types=1);

namespace ConectaBambui\Controllers;

use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;

final class HealthController
{
    public function __invoke(Request $_request): void
    {
        Response::ok(['status' => 'ok']);
    }
}

