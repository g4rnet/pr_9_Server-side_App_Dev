<?php
$navItems = [
    'students'    => ['Студенти',  BASE_URL . '/'],
    'subjects'    => ['Предмети',  BASE_URL . '/subjects.php'],
    'performance' => ['Успішність', BASE_URL . '/uspishinst.php'],
];
?>
<nav class="nav">
    <?php foreach ($navItems as $key => [$label, $href]): ?>
        <a href="<?= h($href) ?>" class="<?= $key === ($currentPage ?? '') ? 'current' : '' ?>"><?= h($label) ?></a>
    <?php endforeach; ?>
</nav>
