<?php
class PerformanceModel extends Model
{
    public function getStudents(): array
    {
        return $this->db_select_array('SELECT id, name FROM `students` ORDER BY id');
    }

    public function getSubjects(): array
    {
        return $this->db_select_array('SELECT id, name FROM `subjects` ORDER BY id');
    }

    public function getRecords(string $search = ''): array
    {
        $like = '%' . addcslashes($search, '%_\\') . '%';

        $stmt = mysqli_prepare($this->link,
            'SELECT p.id, p.student_id, p.subject_id, p.grade, s.name AS student_name, sb.name AS subject_name
             FROM `performance` AS p
             JOIN `students` AS s  ON s.id  = p.student_id
             JOIN `subjects` AS sb ON sb.id = p.subject_id
             WHERE s.name LIKE ? OR sb.name LIKE ?
             ORDER BY p.id'
        );
        mysqli_stmt_bind_param($stmt, 'ss', $like, $like);
        mysqli_stmt_execute($stmt);
        $rows = mysqli_fetch_all(mysqli_stmt_get_result($stmt), MYSQLI_ASSOC);
        mysqli_stmt_close($stmt);

        return $rows;
    }

    /** Додає оцінку з найменшим вільним id. */
    public function addRecord(int $studentId, int $subjectId, int $grade): bool
    {
        return $this->insertWithFreeId('performance', '`student_id`, `subject_id`, `grade`', '?, ?, ?', 'iii', [$studentId, $subjectId, $grade]);
    }

    /** Оновлює оцінку. $newId — необов'язковий новий id запису. */
    public function updateRecord(int $id, int $studentId, int $subjectId, int $grade, ?int $newId = null): bool
    {
        $newId ??= $id;
        $stmt = mysqli_prepare($this->link, 'UPDATE `performance` SET `id` = ?, `student_id` = ?, `subject_id` = ?, `grade` = ? WHERE `id` = ?');
        mysqli_stmt_bind_param($stmt, 'iiiii', $newId, $studentId, $subjectId, $grade, $id);
        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        return $ok;
    }

    public function deleteRecord(int $id): bool
    {
        $stmt = mysqli_prepare($this->link, 'DELETE FROM `performance` WHERE `id` = ?');
        mysqli_stmt_bind_param($stmt, 'i', $id);
        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        return $ok;
    }
}
