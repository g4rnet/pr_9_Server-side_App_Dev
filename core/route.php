<?php
class Route
{
    private const CONTROLLERS = ['students', 'subjects', 'performance'];

    private const ACTIONS = [
        'index'      => 'index',
        'addstudent' => 'addStudent',
        'actions'    => 'actions',
        'getdata'    => 'getData',
        'add'        => 'add',
    ];

    public function start(): void
    {
        $path  = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
        $parts = array_values(array_filter(
            explode('/', $path),
            static fn(string $s): bool => $s !== ''
        ));

        $pos      = array_search('index.php', $parts, true);
        $segments = $pos === false ? [] : array_slice($parts, $pos + 1);

        $controllerKey = strtolower($segments[0] ?? CONTROLLERDEFAULT);
        $actionKey     = strtolower($segments[1] ?? ACTIONDEFAULT);

        if (!in_array($controllerKey, self::CONTROLLERS, true) || !isset(self::ACTIONS[$actionKey])
            || !is_file(dirname(__DIR__) . '/controllers/' . $controllerKey . '.php')) {
            http_response_code(404);
            echo 'Сторінку не знайдено.';
            return;
        }

        $modelFile      = dirname(__DIR__) . '/models/' . $controllerKey . '.php';
        $controllerFile = dirname(__DIR__) . '/controllers/' . $controllerKey . '.php';

        if (!is_file($modelFile) || !is_file($controllerFile)) {
            http_response_code(500);
            echo 'Контролер або модель не знайдено.';
            return;
        }

        require_once $modelFile;
        require_once $controllerFile;

        $className  = ucfirst($controllerKey) . 'Controller';
        $controller = new $className();
        $method     = self::ACTIONS[$actionKey];

        if (!method_exists($controller, $method)) {
            http_response_code(404);
            return;
        }

        $controller->$method();
    }
}
