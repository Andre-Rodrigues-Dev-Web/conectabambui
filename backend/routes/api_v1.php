<?php

declare(strict_types=1);

use ConectaBambui\Controllers\AdminController;
use ConectaBambui\Controllers\AuthController;
use ConectaBambui\Controllers\EventController;
use ConectaBambui\Controllers\FeedController;
use ConectaBambui\Controllers\GroupController;
use ConectaBambui\Controllers\HealthController;
use ConectaBambui\Controllers\JobController;
use ConectaBambui\Controllers\MarketplaceController;
use ConectaBambui\Controllers\NewsController;
use ConectaBambui\Controllers\NotificationController;
use ConectaBambui\Controllers\ProfileController;
use ConectaBambui\Helpers\Router;
use ConectaBambui\Middleware\CorsMiddleware;
use ConectaBambui\Middleware\RateLimitMiddleware;
use ConectaBambui\Middleware\RoleMiddleware;

return static function (Router $router, array $deps): void {
    /** @var CorsMiddleware $cors */
    $cors = $deps['cors'];
    /** @var AuthController $auth */
    $auth = $deps['authController'];
    /** @var FeedController $feed */
    $feed = $deps['feedController'];
    /** @var ProfileController $profiles */
    $profiles = $deps['profileController'];
    /** @var HealthController $health */
    $health = $deps['healthController'];
    /** @var GroupController $groups */
    $groups = $deps['groupController'];
    /** @var MarketplaceController $marketplace */
    $marketplace = $deps['marketplaceController'];
    /** @var EventController $events */
    $events = $deps['eventController'];
    /** @var NewsController $news */
    $news = $deps['newsController'];
    /** @var JobController $jobs */
    $jobs = $deps['jobController'];
    /** @var NotificationController $notifications */
    $notifications = $deps['notificationController'];
    /** @var AdminController $admin */
    $admin = $deps['adminController'];
    $authMw = $deps['authMiddleware'];

    $router->add('GET', '/api/v1/health', static fn ($req, $_p) => $health($req), [$cors]);

    $router->add('POST', '/api/v1/auth/register', static fn ($req, $_p) => $auth->register($req), [
        $cors,
        new RateLimitMiddleware(10, 60, 'auth_register'),
    ]);
    $router->add('POST', '/api/v1/auth/login', static fn ($req, $_p) => $auth->login($req), [
        $cors,
        new RateLimitMiddleware(20, 60, 'auth_login'),
    ]);
    $router->add('POST', '/api/v1/auth/refresh', static fn ($req, $_p) => $auth->refresh($req), [
        $cors,
        new RateLimitMiddleware(30, 60, 'auth_refresh'),
    ]);
    $router->add('POST', '/api/v1/auth/logout', static fn ($req, $_p) => $auth->logout($req), [$cors]);
    $router->add('GET', '/api/v1/auth/me', static fn ($req, $_p) => $auth->me($req), [$cors, $authMw]);

    $router->add('GET', '/api/v1/feed', static fn ($req, $_p) => $feed->list($req), [$cors, $authMw]);
    $router->add('POST', '/api/v1/posts', static fn ($req, $_p) => $feed->createPost($req), [$cors, $authMw]);

    $router->add('GET', '/api/v1/profiles/me', static fn ($req, $_p) => $profiles->me($req), [$cors, $authMw]);
    $router->add('GET', '/api/v1/profiles/{handle}', static fn ($req, $p) => $profiles->byHandle($req, $p), [$cors]);
    $router->add('POST', '/api/v1/users/me/onboarding', static fn ($req, $_p) => $profiles->completeOnboarding($req), [$cors, $authMw]);

    $router->add('GET', '/api/v1/groups', static fn ($req, $_p) => $groups->list($req), [$cors]);
    $router->add('POST', '/api/v1/groups', static fn ($req, $_p) => $groups->create($req), [$cors, $authMw]);

    $router->add('GET', '/api/v1/marketplace/categories', static fn ($req, $_p) => $marketplace->categories($req), [$cors]);
    $router->add('GET', '/api/v1/marketplace/items', static fn ($req, $_p) => $marketplace->list($req), [$cors]);
    $router->add('POST', '/api/v1/marketplace/items', static fn ($req, $_p) => $marketplace->create($req), [$cors, $authMw]);

    $router->add('GET', '/api/v1/events', static fn ($req, $_p) => $events->list($req), [$cors]);
    $router->add('POST', '/api/v1/events', static fn ($req, $_p) => $events->create($req), [$cors, $authMw]);

    $router->add('GET', '/api/v1/news', static fn ($req, $_p) => $news->list($req), [$cors]);
    $router->add('POST', '/api/v1/news', static fn ($req, $_p) => $news->create($req), [$cors, $authMw, new RoleMiddleware(['journalist', 'admin'])]);

    $router->add('GET', '/api/v1/jobs', static fn ($req, $_p) => $jobs->list($req), [$cors]);
    $router->add('POST', '/api/v1/jobs', static fn ($req, $_p) => $jobs->create($req), [$cors, $authMw, new RoleMiddleware(['company', 'admin'])]);

    $router->add('GET', '/api/v1/notifications', static fn ($req, $_p) => $notifications->list($req), [$cors, $authMw]);

    $router->add('GET', '/api/v1/admin/metrics', static fn ($req, $_p) => $admin->metrics($req), [$cors, $authMw, new RoleMiddleware(['admin', 'moderator', 'support'])]);
};
