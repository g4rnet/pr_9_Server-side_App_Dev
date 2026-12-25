<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/core/model.php';
require_once __DIR__ . '/core/route.php';

$r = new Route();
$r->start();
