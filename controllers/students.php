<?php
class StudentsController
{
    private StudentsModel $model;

    public function __construct()
    {
        $this->model = new StudentsModel();
    }

    public function index(): void
    {
        include 'views/default.php';
    }

    public function getData(): void
    {
        $data['students'] = $this->model->getStudentsFromDB();
        $data['groups']   = $this->model->getGroupsFromDB();

        die(json_encode($data));
    }

    private function valid(): bool
    {
        return trim((string) ($_POST['name'] ?? '')) !== '' && (int) ($_POST['group_id'] ?? 0) > 0;
    }

    public function addStudent(): void
    {
        if (!$this->valid()) {
            die(json_encode(false));
        }
        try {
            die(json_encode($this->model->addStudentToDB(trim($_POST['name']), (int) $_POST['group_id'])));
        } catch (mysqli_sql_exception $e) {
            die(json_encode(false));
        }
    }

    public function actions(): void
    {
        if (isset($_POST['delete'])) {
            die(json_encode($this->model->deleteStudentFromDB((int) $_POST['delete'])));
        }

        if (isset($_POST['update'])) {
            $oldId = (int) $_POST['update'];
            // Якщо id не передано, залишаємо старий
            $newId = isset($_POST['id']) && $_POST['id'] !== '' ? (int) $_POST['id'] : $oldId;

            if ($oldId <= 0 || $newId <= 0 || !$this->valid()) {
                die(json_encode(false));
            }
            try {
                die(json_encode($this->model->updateSudentFromDB($oldId, $newId, trim($_POST['name']), (int) $_POST['group_id'])));
            } catch (mysqli_sql_exception $e) {
                // Наприклад, новий id уже зайнятий (PRIMARY)
                die(json_encode(false));
            }
        }

        die(json_encode(false));
    }
}
