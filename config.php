<?php
define('DBHOST', 'sql205.infinityfree.com');
define('DBLOGIN', 'if0_42917037');
define('DBPASSWORD', 'UFQEyOpAMR7Cv');
define('DBNAME', 'if0_42917037_college');
define('CONTROLLERDEFAULT', 'Students');
define('ACTIONDEFAULT', 'index');
define('BASE_URL', '/pr9');

function h($value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}