<?php
// Спільна шапка журналу. Очікує $currentPage: 'students', 'subjects' або 'performance'.
$currentPage = $currentPage ?? '';
?>
<header class="topbar">
    <div class="topbar-inner">
        <span class="brand">Журнал</span>
        <nav class="menu">
            <a href="index.php" class="<?= $currentPage === 'students' ? 'active' : '' ?>">Студенти</a>
            <a href="subjects.php" class="<?= $currentPage === 'subjects' ? 'active' : '' ?>">Предмети</a>
            <a href="uspishinst.php" class="<?= $currentPage === 'performance' ? 'active' : '' ?>">Успішність</a>
        </nav>
    </div>
</header>
