<?php

declare(strict_types=1);

use ConectaBambui\Controllers\AuthController;
use ConectaBambui\Controllers\AdminController;
use ConectaBambui\Controllers\EventController;
use ConectaBambui\Controllers\FeedController;
use ConectaBambui\Controllers\GroupController;
use ConectaBambui\Controllers\HealthController;
use ConectaBambui\Controllers\JobController;
use ConectaBambui\Controllers\MarketplaceController;
use ConectaBambui\Controllers\NewsController;
use ConectaBambui\Controllers\NotificationController;
use ConectaBambui\Controllers\ProfileController;
use ConectaBambui\Helpers\AuthContext;
use ConectaBambui\Helpers\Env;
use ConectaBambui\Helpers\Request;
use ConectaBambui\Helpers\Response;
use ConectaBambui\Helpers\Router;
use ConectaBambui\Middleware\AuthMiddleware;
use ConectaBambui\Middleware\CorsMiddleware;
use ConectaBambui\Repositories\AdminRepository;
use ConectaBambui\Repositories\EventRepository;
use ConectaBambui\Repositories\GroupRepository;
use ConectaBambui\Repositories\JobRepository;
use ConectaBambui\Repositories\MarketplaceRepository;
use ConectaBambui\Repositories\NewsRepository;
use ConectaBambui\Repositories\NotificationRepository;
use ConectaBambui\Repositories\PostRepository;
use ConectaBambui\Repositories\ProfileRepository;
use ConectaBambui\Repositories\SessionRepository;
use ConectaBambui\Repositories\UserRepository;
use ConectaBambui\Services\AdminService;
use ConectaBambui\Services\EventService;
use ConectaBambui\Services\AuthService;
use ConectaBambui\Services\FeedService;
use ConectaBambui\Services\GroupService;
use ConectaBambui\Services\JobService;
use ConectaBambui\Services\MarketplaceService;
use ConectaBambui\Services\NewsService;
use ConectaBambui\Services\NotificationService;
use ConectaBambui\Services\ProfileService;

require __DIR__ . '/../app/Helpers/Autoload.php';
Env::load(__DIR__ . '/../.env');

$appConfig = require __DIR__ . '/../config/app.php';
date_default_timezone_set((string) $appConfig['timezone']);

header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header('Permissions-Policy: geolocation=(), microphone=(), camera=()');

$origin = $_SERVER['HTTP_ORIGIN'] ?? null;
$allowedOriginsRaw = (string) Env::get('CORS_ALLOWED_ORIGINS', '*');
$allowCredentials = Env::bool('CORS_ALLOW_CREDENTIALS', false);
$allowedOrigins = array_values(array_filter(array_map('trim', explode(',', $allowedOriginsRaw))));
$allowAnyOrigin = $allowedOriginsRaw === '*' || in_array('*', $allowedOrigins, true);

if (is_string($origin) && $origin !== '') {
    if ($allowAnyOrigin || in_array($origin, $allowedOrigins, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    }
} elseif ($allowAnyOrigin) {
    header('Access-Control-Allow-Origin: *');
}

header('Access-Control-Allow-Methods: GET,POST,PUT,PATCH,DELETE,OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Max-Age: 600');
if ($allowCredentials) {
    header('Access-Control-Allow-Credentials: true');
}

if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

set_exception_handler(static function (Throwable $e): void {
    $appConfig = require __DIR__ . '/../config/app.php';
    if (($appConfig['debug'] ?? false) === true) {
        Response::error(500, 'INTERNAL_ERROR', $e->getMessage(), ['trace' => $e->getTraceAsString()]);
        return;
    }
    Response::error(500, 'INTERNAL_ERROR', 'Erro interno');
});

set_error_handler(static function (int $severity, string $message, string $file, int $line): bool {
    throw new ErrorException($message, 0, $severity, $file, $line);
});

AuthContext::clear();
$request = Request::fromGlobals();

$users = new UserRepository();
$profilesRepo = new ProfileRepository();
$sessions = new SessionRepository();
$posts = new PostRepository();
$groups = new GroupRepository();
$marketplace = new MarketplaceRepository();
$events = new EventRepository();
$news = new NewsRepository();
$jobs = new JobRepository();
$notifications = new NotificationRepository();
$adminRepo = new AdminRepository();

$authService = new AuthService($users, $profilesRepo, $sessions);
$profileService = new ProfileService($profilesRepo);
$feedService = new FeedService($posts);
$groupService = new GroupService($groups);
$marketplaceService = new MarketplaceService($marketplace);
$eventService = new EventService($events);
$newsService = new NewsService($news);
$jobService = new JobService($jobs);
$notificationService = new NotificationService($notifications);
$adminService = new AdminService($adminRepo);

$cors = new CorsMiddleware();
$authMiddleware = new AuthMiddleware($users);

$deps = [
    'cors' => $cors,
    'authMiddleware' => $authMiddleware,
    'authController' => new AuthController($authService),
    'feedController' => new FeedController($feedService),
    'profileController' => new ProfileController($profileService, $authService),
    'healthController' => new HealthController(),
    'groupController' => new GroupController($groupService),
    'marketplaceController' => new MarketplaceController($marketplaceService),
    'eventController' => new EventController($eventService),
    'newsController' => new NewsController($newsService),
    'jobController' => new JobController($jobService),
    'notificationController' => new NotificationController($notificationService),
    'adminController' => new AdminController($adminService),
];

$router = new Router();
$registerRoutes = require __DIR__ . '/../routes/api_v1.php';
$registerRoutes($router, $deps);

$router->dispatch($request);
