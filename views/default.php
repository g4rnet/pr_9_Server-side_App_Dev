<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Студенти — Журнал</title>
    <link rel="stylesheet" href="/pr9/assets/journal.css">
    <script src="/pr9/assets/vue.js"></script>
    <script src="/pr9/assets/axios.min.js"></script>
    <script src="/pr9/assets/journal-core.js"></script>
</head>
<body>
<?php $currentPage = 'students'; require __DIR__ . '/header.php'; ?>
<div id="app" v-cloak></div>
<script>
    window.JOURNAL_API = '/pr9/index.php/';
    new Vue(Object.assign({ el: '#app' }, JournalPages.students));
</script>
</body>
</html>
