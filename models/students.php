<?php
class StudentsModel extends Model
{
    public function getStudentsFromDB(): array
    {
        return $this->db_select_array(
            'SELECT s.*, g.name AS `group` FROM `students` AS s LEFT JOIN `groups` AS g ON (g.id = s.group_id) ORDER BY s.id'
        );
    }

    public function getGroupsFromDB(): array
    {
        return $this->db_select_array('SELECT id, name FROM `groups` ORDER BY id');
    }

    /** Додає студента з найменшим вільним id. */
    public function addStudentToDB(string $name, int $groupId): bool
    {
        return $this->insertWithFreeId('students', '`name`, `group_id`', '?, ?', 'si', [$name, $groupId]);
    }

    /** Оновлює студента. $newId — новий id (якщо змінюємо), інакше залишається $oldId. */
    public function updateSudentFromDB(int $oldId, int $newId, string $name, int $groupId): bool
    {
        $stmt = mysqli_prepare($this->link, 'UPDATE `students` SET `id` = ?, `name` = ?, `group_id` = ? WHERE `id` = ?');
        mysqli_stmt_bind_param($stmt, 'isii', $newId, $name, $groupId, $oldId);
        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        return $ok;
    }

    public function deleteStudentFromDB(int $id): bool
    {
        $stmt = mysqli_prepare($this->link, 'DELETE FROM `students` WHERE `id` = ?');
        mysqli_stmt_bind_param($stmt, 'i', $id);
        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        return $ok;
    }
}
