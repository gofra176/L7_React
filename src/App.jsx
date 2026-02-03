import { useMemo, useState } from "react";

const STATUS_ACTIVE = "Активная задача";
const STATUS_DONE = "Задача выполнена";
const STATUS_CANCELLED = "Задача отменена";

const PRIORITY_HIGH = "Высокий";
const PRIORITY_MEDIUM = "Средний";
const PRIORITY_LOW = "Низкий";

const FILTER_ALL = "all";
const FILTER_ACTIVE = "active";
const FILTER_DONE = "done";

function createEmptyForm() {
  return {
    title: "",
    deviceType: "",
    customer: "",
    priority: PRIORITY_MEDIUM,
    status: STATUS_ACTIVE,
    description: "",
  };
}

function validateForm(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = "Название задачи обязательно";
  if (!values.deviceType.trim())
    errors.deviceType = "Тип техники обязателен (например, ноутбук)";
  if (!values.customer.trim()) errors.customer = "Укажите клиента / отдел";
  if (!values.priority) errors.priority = "Выберите приоритет";
  if (!values.status) errors.status = "Выберите статус";
  if (!values.description.trim())
    errors.description = "Краткое описание обязательно";
  return errors;
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState(FILTER_ALL);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formValues, setFormValues] = useState(createEmptyForm());
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editingCell, setEditingCell] = useState(null); // { id, field }

  const filteredTasks = useMemo(() => {
    if (filter === FILTER_ACTIVE) {
      return tasks.filter((t) => t.status === STATUS_ACTIVE);
    }
    if (filter === FILTER_DONE) {
      return tasks.filter(
        (t) => t.status === STATUS_DONE || t.status === STATUS_CANCELLED
      );
    }
    return tasks;
  }, [tasks, filter]);

  const counts = useMemo(() => {
    const all = tasks.length;
    const active = tasks.filter((t) => t.status === STATUS_ACTIVE).length;
    const done = tasks.filter(
      (t) => t.status === STATUS_DONE || t.status === STATUS_CANCELLED
    ).length;
    return { all, active, done };
  }, [tasks]);

  function openModal() {
    setFormValues(createEmptyForm());
    setFormErrors({});
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setIsSubmitting(false);
  }

  function handleFormChange(field, value) {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleCreateTask(e) {
    e.preventDefault();
    const errors = validateForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setIsSubmitting(true);

    const newTask = {
      id: Date.now(),
      ...formValues,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
    setIsSubmitting(false);
    setIsModalOpen(false);
  }

  function handleDeleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function startEditCell(id, field) {
    setEditingCell({ id, field });
  }

  function finishEditCell(id, field, value) {
    const trimmed = typeof value === "string" ? value.trim() : value;

    // пустые значения сохранять нельзя
    if (field !== "status" && (!trimmed || trimmed === "")) {
      return;
    }

    if (field === "status" && !trimmed) {
      return;
    }

    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, [field]: trimmed } : task
      )
    );
    setEditingCell(null);
  }

  function renderStatusPill(status) {
    let className = "status-pill ";
    if (status === STATUS_ACTIVE) className += "status-active";
    else if (status === STATUS_DONE) className += "status-done";
    else className += "status-cancelled";

    return <span className={className}>{status}</span>;
  }

  function renderPriorityPill(priority) {
    let className = "priority-pill ";
    if (priority === PRIORITY_HIGH) className += "priority-high";
    else if (priority === PRIORITY_MEDIUM) className += "priority-medium";
    else className += "priority-low";

    return <span className={className}>{priority}</span>;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-title-block">
          <div className="app-title">Таск-лист магазина техники</div>
          <div className="app-subtitle">
            Управление задачами по заказам и сервису электроники
          </div>
        </div>

        <button className="add-task-button" onClick={openModal}>
          <span className="icon">＋</span>
          <span>Добавить задачу</span>
        </button>
      </header>

      <div className="filter-tabs">
        <button
          className={
            "filter-tab " + (filter === FILTER_ALL ? "active" : "")
          }
          onClick={() => setFilter(FILTER_ALL)}
        >
          Все задачи <span className="count">{counts.all}</span>
        </button>
        <button
          className={
            "filter-tab " + (filter === FILTER_ACTIVE ? "active" : "")
          }
          onClick={() => setFilter(FILTER_ACTIVE)}
        >
          Активные задачи <span className="count">{counts.active}</span>
        </button>
        <button
          className={
            "filter-tab " + (filter === FILTER_DONE ? "active" : "")
          }
          onClick={() => setFilter(FILTER_DONE)}
        >
          Завершенные задачи <span className="count">{counts.done}</span>
        </button>
      </div>

      <div className="table-wrapper">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            Пока нет задач. Нажмите «Добавить задачу», чтобы создать первую.
          </div>
        ) : (
          <table className="tasks-table">
            <thead>
              <tr>
                <th>Задача</th>
                <th>Тип техники</th>
                <th>Клиент / отдел</th>
                <th>Приоритет</th>
                <th>Статус</th>
                <th>Комментарий</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => {
                const isEditing = (field) =>
                  editingCell &&
                  editingCell.id === task.id &&
                  editingCell.field === field;

                return (
                  <tr key={task.id}>
                    <td
                      onClick={() => startEditCell(task.id, "title")}
                      style={{ cursor: "pointer" }}
                    >
                      {isEditing("title") ? (
                        <input
                          autoFocus
                          className="inline-input"
                          defaultValue={task.title}
                          onBlur={(e) =>
                            finishEditCell(
                              task.id,
                              "title",
                              e.target.value
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter")
                              e.currentTarget.blur();
                          }}
                        />
                      ) : (
                        <div className="cell-title">{task.title}</div>
                      )}
                    </td>

                    <td
                      onClick={() => startEditCell(task.id, "deviceType")}
                      style={{ cursor: "pointer" }}
                    >
                      {isEditing("deviceType") ? (
                        <input
                          autoFocus
                          className="inline-input"
                          defaultValue={task.deviceType}
                          onBlur={(e) =>
                            finishEditCell(
                              task.id,
                              "deviceType",
                              e.target.value
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter")
                              e.currentTarget.blur();
                          }}
                        />
                      ) : (
                        <div>{task.deviceType}</div>
                      )}
                    </td>

                    <td
                      onClick={() => startEditCell(task.id, "customer")}
                      style={{ cursor: "pointer" }}
                    >
                      {isEditing("customer") ? (
                        <input
                          autoFocus
                          className="inline-input"
                          defaultValue={task.customer}
                          onBlur={(e) =>
                            finishEditCell(
                              task.id,
                              "customer",
                              e.target.value
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter")
                              e.currentTarget.blur();
                          }}
                        />
                      ) : (
                        <div className="cell-subtitle">{task.customer}</div>
                      )}
                    </td>

                    <td
                      onClick={() => startEditCell(task.id, "priority")}
                      style={{ cursor: "pointer" }}
                    >
                      {isEditing("priority") ? (
                        <select
                          autoFocus
                          className="inline-select"
                          defaultValue={task.priority}
                          onBlur={(e) =>
                            finishEditCell(
                              task.id,
                              "priority",
                              e.target.value
                            )
                          }
                        >
                          <option value={PRIORITY_HIGH}>
                            {PRIORITY_HIGH}
                          </option>
                          <option value={PRIORITY_MEDIUM}>
                            {PRIORITY_MEDIUM}
                          </option>
                          <option value={PRIORITY_LOW}>
                            {PRIORITY_LOW}
                          </option>
                        </select>
                      ) : (
                        renderPriorityPill(task.priority)
                      )}
                    </td>

                    <td
                      onClick={() => startEditCell(task.id, "status")}
                      style={{ cursor: "pointer" }}
                    >
                      {isEditing("status") ? (
                        <select
                          autoFocus
                          className="inline-select"
                          defaultValue={task.status}
                          onBlur={(e) =>
                            finishEditCell(
                              task.id,
                              "status",
                              e.target.value
                            )
                          }
                        >
                          <option value={STATUS_ACTIVE}>
                            {STATUS_ACTIVE}
                          </option>
                          <option value={STATUS_DONE}>
                            {STATUS_DONE}
                          </option>
                          <option value={STATUS_CANCELLED}>
                            {STATUS_CANCELLED}
                          </option>
                        </select>
                      ) : (
                        renderStatusPill(task.status)
                      )}
                    </td>

                    <td
                      onClick={() =>
                        startEditCell(task.id, "description")
                      }
                      style={{ cursor: "pointer", maxWidth: 220 }}
                    >
                      {isEditing("description") ? (
                        <input
                          autoFocus
                          className="inline-input"
                          defaultValue={task.description}
                          onBlur={(e) =>
                            finishEditCell(
                              task.id,
                              "description",
                              e.target.value
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter")
                              e.currentTarget.blur();
                          }}
                        />
                      ) : (
                        <div className="cell-subtitle">
                          {task.description}
                        </div>
                      )}
                    </td>

                    <td>
                      <button
                        className="delete-icon-button"
                        onClick={() => handleDeleteTask(task.id)}
                        aria-label="Удалить задачу"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Новая задача магазина техники</div>
              <button className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form className="modal-form" onSubmit={handleCreateTask}>
              <label className="form-label modal-form-full">
                Название задачи
                <span className="required">*</span>
                <input
                  className="form-input"
                  value={formValues.title}
                  onChange={(e) =>
                    handleFormChange("title", e.target.value)
                  }
                  placeholder="Закупить 10 ноутбуков Asus..."
                />
                {formErrors.title && (
                  <div className="field-error">{formErrors.title}</div>
                )}
              </label>

              <label className="form-label">
                Тип техники<span className="required">*</span>
                <input
                  className="form-input"
                  value={formValues.deviceType}
                  onChange={(e) =>
                    handleFormChange("deviceType", e.target.value)
                  }
                  placeholder="Ноутбук, смартфон, телевизор..."
                />
                {formErrors.deviceType && (
                  <div className="field-error">
                    {formErrors.deviceType}
                  </div>
                )}
              </label>

              <label className="form-label">
                Клиент / отдел<span className="required">*</span>
                <input
                  className="form-input"
                  value={formValues.customer}
                  onChange={(e) =>
                    handleFormChange("customer", e.target.value)
                  }
                  placeholder="Иванов И.И., отдел продаж..."
                />
                {formErrors.customer && (
                  <div className="field-error">
                    {formErrors.customer}
                  </div>
                )}
              </label>

              <label className="form-label">
                Приоритет<span className="required">*</span>
                <select
                  className="form-select"
                  value={formValues.priority}
                  onChange={(e) =>
                    handleFormChange("priority", e.target.value)
                  }
                >
                  <option value={PRIORITY_HIGH}>{PRIORITY_HIGH}</option>
                  <option value={PRIORITY_MEDIUM}>
                    {PRIORITY_MEDIUM}
                  </option>
                  <option value={PRIORITY_LOW}>{PRIORITY_LOW}</option>
                </select>
                {formErrors.priority && (
                  <div className="field-error">
                    {formErrors.priority}
                  </div>
                )}
              </label>

              <label className="form-label">
                Статус<span className="required">*</span>
                <select
                  className="form-select"
                  value={formValues.status}
                  onChange={(e) =>
                    handleFormChange("status", e.target.value)
                  }
                >
                  <option value={STATUS_ACTIVE}>{STATUS_ACTIVE}</option>
                  <option value={STATUS_DONE}>{STATUS_DONE}</option>
                  <option value={STATUS_CANCELLED}>
                    {STATUS_CANCELLED}
                  </option>
                </select>
                {formErrors.status && (
                  <div className="field-error">{formErrors.status}</div>
                )}
              </label>

              <label className="form-label modal-form-full">
                Описание<span className="required">*</span>
                <textarea
                  className="form-textarea"
                  value={formValues.description}
                  onChange={(e) =>
                    handleFormChange("description", e.target.value)
                  }
                  placeholder="Кратко опишите, что нужно сделать по этой задаче."
                />
                {formErrors.description && (
                  <div className="field-error">
                    {formErrors.description}
                  </div>
                )}
              </label>

              <div className="modal-footer modal-form-full">
                <button
                  type="button"
                  className="button-secondary"
                  onClick={closeModal}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="button-primary"
                  disabled={isSubmitting}
                >
                  Создать задачу
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
