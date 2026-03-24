<?php

declare(strict_types=1);

namespace ConectaBambui\Tests;

use ConectaBambui\Helpers\Jwt;
use PHPUnit\Framework\TestCase;

final class JwtTest extends TestCase
{
    public function testEncodeDecode(): void
    {
        $secret = 'test-secret';
        $token = Jwt::encode(['sub' => 'u1', 'exp' => time() + 60], $secret);
        $payload = Jwt::decode($token, $secret);

        self::assertSame('u1', $payload['sub']);
    }
}

