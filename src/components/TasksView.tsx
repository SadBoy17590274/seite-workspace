import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  CalendarDays,
  Check,
  ListChecks,
  Plus,
  Trash2,
} from "lucide-react";
import type { Task } from "../types";
import { formatTaskDue, toDateKey } from "../lib/date";
import { PageHeading } from "./PageHeading";

type TaskFilter = "all" | "open" | "done";

interface TasksViewProps {
  tasks: Task[];
  onAddTask: (title: string, dueDate: string | null) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const FILTERS: { id: TaskFilter; label: string }[] = [
  { id: "all", label: "Alle" },
  { id: "open", label: "Offen" },
  { id: "done", label: "Erledigt" },
];

export function TasksView({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}: TasksViewProps) {
  const today = new Date();
  const todayKey = toDateKey(today);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(todayKey);
  const [filter, setFilter] = useState<TaskFilter>("all");

  const doneCount = tasks.filter((task) => task.done).length;
  const openCount = tasks.length - doneCount;
  const progress =
    tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);

  const sortedTasks = useMemo(
    () =>
      [...tasks].sort((a, b) => {
        if (a.done !== b.done) return Number(a.done) - Number(b.done);
        const aDue = a.dueDate ?? "9999-12-31";
        const bDue = b.dueDate ?? "9999-12-31";
        if (aDue !== bDue) return aDue.localeCompare(bDue);
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }),
    [tasks],
  );

  const visibleTasks = sortedTasks.filter((task) => {
    if (filter === "open") return !task.done;
    if (filter === "done") return task.done;
    return true;
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask(trimmed, dueDate || null);
    setTitle("");
  }

  return (
    <div className="view view--tasks">
      <PageHeading
        eyebrow="Dein Plan"
        title="Aufgaben"
        description="Kleine Schritte, klar sortiert. Was du hier festhältst, findet auch im Kalender und auf „Heute“ seinen Platz."
      />

      <section className="card tasks-card" aria-labelledby="tasks-title">
        <div className="tasks-card__head">
          <div>
            <p className="card-kicker">Alles im Blick</p>
            <h2 id="tasks-title">Deine Liste</h2>
          </div>
          <div className="tasks-summary">
            <span>
              <strong>{doneCount}</strong> von {tasks.length} erledigt
            </span>
            <div
              className="tasks-progress"
              role="progressbar"
              aria-label="Erledigte Aufgaben"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        <form className="tasks-form" onSubmit={handleSubmit}>
          <label className="tasks-form__title">
            <span className="sr-only">Neue Aufgabe</span>
            <Plus size={19} strokeWidth={2} aria-hidden="true" />
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Was möchtest du erledigen?"
              maxLength={140}
              autoComplete="off"
            />
          </label>
          <label className="tasks-form__date">
            <span className="sr-only">Fällig am</span>
            <CalendarDays size={17} strokeWidth={1.8} aria-hidden="true" />
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              aria-label="Fällig am"
            />
          </label>
          <button
            type="submit"
            className="button button--dark tasks-form__submit"
            disabled={!title.trim()}
          >
            Hinzufügen
          </button>
        </form>

        <div className="tasks-toolbar">
          <div
            className="segmented"
            role="group"
            aria-label="Aufgaben filtern"
          >
            {FILTERS.map((item) => {
              const count =
                item.id === "all"
                  ? tasks.length
                  : item.id === "open"
                    ? openCount
                    : doneCount;
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`segmented__item${active ? " is-active" : ""}`}
                  onClick={() => setFilter(item.id)}
                  aria-pressed={active}
                >
                  {item.label}
                  <span>{count}</span>
                </button>
              );
            })}
          </div>
          <span className="tasks-toolbar__hint">
            Nach Datum sortiert
          </span>
        </div>

        {visibleTasks.length > 0 ? (
          <ul className="tasks-list" aria-label="Aufgaben">
            {visibleTasks.map((task) => {
              const overdue =
                !task.done && task.dueDate !== null && task.dueDate < todayKey;
              return (
                <li
                  key={task.id}
                  className={`task-row${task.done ? " is-done" : ""}`}
                >
                  <button
                    type="button"
                    className="task-check"
                    onClick={() => onToggleTask(task.id)}
                    aria-pressed={task.done}
                    aria-label={`${task.title} als ${
                      task.done ? "offen" : "erledigt"
                    } markieren`}
                  >
                    {task.done && <Check size={15} strokeWidth={2.8} />}
                  </button>
                  <div className="task-row__body">
                    <span className="task-row__title">{task.title}</span>
                    {task.dueDate && (
                      <span
                        className={`task-due${overdue ? " is-overdue" : ""}${
                          task.dueDate === todayKey && !task.done
                            ? " is-today"
                            : ""
                        }`}
                      >
                        <CalendarDays size={13} aria-hidden="true" />
                        {overdue && task.dueDate < todayKey
                          ? `Überfällig · ${formatTaskDue(task.dueDate, today)}`
                          : formatTaskDue(task.dueDate, today)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="task-row__delete"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Aufgabe „${task.title}“ löschen`}
                    title="Aufgabe löschen"
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="tasks-empty">
            <span aria-hidden="true">
              {filter === "done" ? (
                <Check size={24} strokeWidth={1.8} />
              ) : (
                <ListChecks size={25} strokeWidth={1.7} />
              )}
            </span>
            <h3>
              {filter === "done"
                ? "Noch nichts erledigt."
                : filter === "open"
                  ? "Alles erledigt – gut gemacht."
                  : "Deine Liste ist noch leer."}
            </h3>
            <p>
              {filter === "done"
                ? "Sobald du eine Aufgabe abhakst, erscheint sie hier."
                : filter === "open"
                  ? "Du kannst neue Aufgaben oben ergänzen."
                  : "Schreib deinen ersten kleinen Schritt in das Feld oben."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
