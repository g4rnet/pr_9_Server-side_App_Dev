<?php
class SubjectsController
{
    private SubjectsModel $model;

    public function __construct()
    {
        $this->model = new SubjectsModel();
    }

    public function getData(): void
    {
        die(json_encode(['subjects' => $this->model->getSubjects()]));
    }

    public function add(): void
    {
        $name = trim((string) ($_POST['name'] ?? ''));
        $this->reply(fn() => $name !== '' && $this->model->addSubject($name));
    }

    public function actions(): void
    {
        if (isset($_POST['delete'])) {
            $this->reply(fn() => $this->model->deleteSubject((int) $_POST['delete']));
        }

        $oldId = (int) ($_POST['update'] ?? 0);
        $newId = isset($_POST['id']) && $_POST['id'] !== '' ? (int) $_POST['id'] : $oldId;
        $name  = trim((string) ($_POST['name'] ?? ''));

        $this->reply(fn() => $oldId > 0 && $newId > 0 && $name !== ''
            && $this->model->updateSubject($oldId, $name, $newId));
    }

    private function reply(callable $action): void
    {
        try {
            die(json_encode((bool) $action()));
        } catch (mysqli_sql_exception $e) {
            // Дубль назви або id, неіснуючий зв’язок тощо
            die(json_encode(false));
        }
    }
}
