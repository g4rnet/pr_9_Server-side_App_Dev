<?php
class SubjectsModel extends Model
{
    public function getSubjects(): array
    {
        return $this->db_select_array('SELECT id, name FROM `subjects` ORDER BY id');
    }

    /** Додає предмет з найменшим вільним id. */
    public function addSubject(string $name): bool
    {
        return $this->insertWithFreeId('subjects', '`name`', '?', 's', [$name]);
    }

    /** Оновлює предмет. $newId — необов'язковий новий id (ПР8-сторінки викликають без нього). */
    public function updateSubject(int $id, string $name, ?int $newId = null): bool
    {
        $newId ??= $id;
        $stmt = mysqli_prepare($this->link, 'UPDATE `subjects` SET `id` = ?, `name` = ? WHERE `id` = ?');
        mysqli_stmt_bind_param($stmt, 'isi', $newId, $name, $id);
        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        return $ok;
    }

    public function deleteSubject(int $id): bool
    {
        $stmt = mysqli_prepare($this->link, 'DELETE FROM `subjects` WHERE `id` = ?');
        mysqli_stmt_bind_param($stmt, 'i', $id);
        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        return $ok;
    }
}
