<?php
class PerformanceController
{
    private PerformanceModel $model;

    public function __construct()
    {
        $this->model = new PerformanceModel();
    }

    public function getData(): void
    {
        die(json_encode([
            'records'  => $this->model->getRecords(trim((string) ($_GET['q'] ?? ''))),
            'students' => $this->model->getStudents(),
            'subjects' => $this->model->getSubjects(),
        ]));
    }

    public function add(): void
    {
        $this->save(0, 0);
    }

    public function actions(): void
    {
        if (isset($_POST['delete'])) {
            die(json_encode($this->model->deleteRecord((int) $_POST['delete'])));
        }

        $oldId = (int) ($_POST['update'] ?? 0);
        $newId = isset($_POST['id']) && $_POST['id'] !== '' ? (int) $_POST['id'] : $oldId;
        $this->save($oldId, $newId);
    }

    /** $oldId = 0 — додавання; інакше оновлення запису $oldId з новим id $newId. */
    private function save(int $oldId, int $newId): void
    {
        $st    = (int) ($_POST['student_id'] ?? 0);
        $sb    = (int) ($_POST['subject_id'] ?? 0);
        $grade = filter_var($_POST['grade'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 100]]);

        if ($st <= 0 || $sb <= 0 || $grade === false || ($oldId > 0 && $newId <= 0)) {
            die(json_encode(false));
        }
        try {
            $ok = $oldId > 0
                ? $this->model->updateRecord($oldId, $st, $sb, $grade, $newId)
                : $this->model->addRecord($st, $sb, $grade);
            die(json_encode($ok));
        } catch (mysqli_sql_exception $e) {
            die(json_encode(false));
        }
    }
}
