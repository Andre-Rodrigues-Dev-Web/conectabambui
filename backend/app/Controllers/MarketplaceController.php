<?php

declare(strict_types=1);

namespace ConectaBambui\Controllers;

use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Services\MarketplaceService;
use ConectaBambui\Validators\Validator;

final class MarketplaceController
{
    public function __construct(
        private readonly MarketplaceService $marketplace,
    ) {}

    public function categories(Request $_request): void
    {
        Response::ok($this->marketplace->listCategories());
    }

    public function list(Request $request): void
    {
        $page = Validator::intQuery($request->query, 'page', 1, 1, 1000000);
        $pageSize = Validator::intQuery($request->query, 'pageSize', 20, 1, 50);
        $data = $this->marketplace->listItems($page, $pageSize);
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
        if ($title === null) {
            Response::error(422, 'VALIDATION_ERROR', 'Título inválido');
            return;
        }

        $description = isset($input['description']) && is_string($input['description']) ? trim($input['description']) : null;
        $currency = Validator::requiredString($input, 'currency', 3, 3) ?? 'BRL';
        $location = isset($input['location']) && is_string($input['location']) ? trim($input['location']) : null;
        $categoryId = isset($input['categoryId']) && is_string($input['categoryId']) ? $input['categoryId'] : null;

        $priceCents = null;
        if (isset($input['priceCents'])) {
            $raw = $input['priceCents'];
            if (is_int($raw) && $raw >= 0) {
                $priceCents = $raw;
            }
            if (is_string($raw) && ctype_digit($raw)) {
                $priceCents = (int) $raw;
            }
        }

        $item = $this->marketplace->createItem($userId, [
            'title' => $title,
            'description' => $description,
            'currency' => $currency,
            'location' => $location,
            'price_cents' => $priceCents,
            'category_id' => $categoryId,
            'condition_type' => null,
        ]);

        Response::created(['item' => $item]);
    }
}

