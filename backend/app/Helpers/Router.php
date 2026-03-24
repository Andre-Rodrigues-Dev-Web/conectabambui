<?php

declare(strict_types=1);

namespace ConectaBambui\Helpers;

final class Router
{
    private array $routes = [];

    public function add(string $method, string $path, callable $handler, array $middleware = []): void
    {
        $method = strtoupper($method);
        $this->routes[$method][] = [
            'path' => $path,
            'regex' => $this->compile($path),
            'handler' => $handler,
            'middleware' => $middleware,
        ];
    }

    public function dispatch(Request $request): void
    {
        $routes = $this->routes[$request->method] ?? [];
        foreach ($routes as $route) {
            if (preg_match($route['regex'], $request->path, $matches) !== 1) {
                continue;
            }

            $params = [];
            foreach ($matches as $key => $value) {
                if (is_string($key)) {
                    $params[$key] = $value;
                }
            }

            $handler = $route['handler'];
            $stack = $route['middleware'];

            $next = static function () use ($handler, $request, $params): void {
                $handler($request, $params);
            };

            foreach (array_reverse($stack) as $mw) {
                $next = static function () use ($mw, $request, $params, $next): void {
                    $mw($request, $params, $next);
                };
            }

            $next();
            return;
        }

        Response::error(404, 'NOT_FOUND', 'Rota não encontrada');
    }

    private function compile(string $path): string
    {
        $pattern = preg_replace('#\\{([a-zA-Z_][a-zA-Z0-9_]*)\\}#', '(?P<$1>[^/]+)', $path);
        $pattern = str_replace('/', '\\/', (string) $pattern);
        return '/^' . $pattern . '$/';
    }
}

