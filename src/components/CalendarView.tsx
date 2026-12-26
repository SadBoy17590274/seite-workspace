import { useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Plus,
} from "lucide-react";
import type { Note, Task } from "../types";
import {
  WEEKDAYS_SHORT,
  formatDateLong,
  formatMonthYear,
  formatTaskDue,
  fromDateKey,
  getMonthGrid,
  toDateKey,
} from "../lib/date";
import { PageHeading } from "./PageHeading";

interface CalendarViewProps {
  notes: Note[];
  tasks: Task[];
  selectedDateKey: string;
  onSelectDate: (key: string) => void;
  onToggleTask: (id: string) => void;
  onOpenNote: (id: string) => void;
  onShowTasks: () => void;
}

export function CalendarView({
  notes,
  tasks,
  selectedDateKey,
  onSelectDate,
  onToggleTask,
  onOpenNote,
  onShowTasks,
}: CalendarViewProps) {
  const today = new Date();
  const todayKey = toDateKey(today);
  const selectedDate = fromDateKey(selectedDateKey);
  const [viewDate, setViewDate] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
  );

  const year = viewDate.getFullYear();
  const monthIndex = viewDate.getMonth();
  const days = useMemo(
    () => getMonthGrid(year, monthIndex),
    [year, monthIndex],
  );

  const notesByDay = useMemo(() => {
    const map = new Map<string, Note[]>();
    for (const note of notes) {
      const key = toDateKey(new Date(note.updatedAt));
      const bucket = map.get(key);
      if (bucket) bucket.push(note);
      else map.set(key, [note]);
    }
    return map;
  }, [notes]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      if (!task.dueDate) continue;
      const bucket = map.get(task.dueDate);
      if (bucket) bucket.push(task);
      else map.set(task.dueDate, [task]);
    }
    return map;
  }, [tasks]);

  const selectedNotes = notesByDay.get(selectedDateKey) ?? [];
  const selectedTasks = tasksByDay.get(selectedDateKey) ?? [];

  function changeMonth(delta: number) {
    const target = new Date(year, monthIndex + delta, 1);
    const maxDay = new Date(
      target.getFullYear(),
      target.getMonth() + 1,
      0,
    ).getDate();
    const nextDay = Math.min(selectedDate.getDate(), maxDay);
    setViewDate(target);
    onSelectDate(
      toDateKey(new Date(target.getFullYear(), target.getMonth(), nextDay)),
    );
  }

  function goToToday() {
    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
    onSelectDate(todayKey);
  }

  function selectDay(day: Date) {
    onSelectDate(toDateKey(day));
    if (
      day.getMonth() !== monthIndex ||
      day.getFullYear() !== viewDate.getFullYear()
    ) {
      setViewDate(new Date(day.getFullYear(), day.getMonth(), 1));
    }
  }

  const selectedWeekday = formatDateLong(selectedDate).split(",")[0];
  const selectedMonthYear = formatMonthYear(selectedDate);
  const selectedIsToday = selectedDateKey === todayKey;

  return (
    <div className="view view--calendar">
      <PageHeading
        eyebrow="Dein Monat"
        title="Kalender"
        description="Trage Aufgaben mit Datum ein und sieh auf einen Blick, an welchem Tag etwas ansteht."
      />

      <div className="calendar-layout">
        <section className="card calendar-card" aria-label="Monatskalender">
          <div className="calendar-card__head">
            <div>
              <p className="card-kicker">Monatsansicht</p>
              <h2>{formatMonthYear(viewDate)}</h2>
            </div>
            <div className="calendar-controls">
              <button
                type="button"
                className="icon-button"
                onClick={() => changeMonth(-1)}
                aria-label="Vorheriger Monat"
              >
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="button button--ghost calendar-controls__today"
                onClick={goToToday}
              >
                Heute
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => changeMonth(1)}
                aria-label="Nächster Monat"
              >
                <ChevronRight size={19} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="calendar-weekdays" aria-hidden="true">
            {WEEKDAYS_SHORT.map((weekday) => (
              <span key={weekday}>{weekday}</span>
            ))}
          </div>

          <div className="calendar-grid">
            {days.map((day) => {
              const key = toDateKey(day);
              const outside = day.getMonth() !== monthIndex;
              const isToday = key === todayKey;
              const selected = key === selectedDateKey;
              const dayNoteCount = notesByDay.get(key)?.length ?? 0;
              const dayTaskCount = tasksByDay.get(key)?.length ?? 0;
              return (
                <button
                  key={key}
                  type="button"
                  className={[
                    "calendar-day",
                    outside ? "is-outside" : "",
                    isToday ? "is-today" : "",
                    selected ? "is-selected" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => selectDay(day)}
                  aria-label={formatDateLong(day, true)}
                  aria-pressed={selected}
                  aria-current={isToday ? "date" : undefined}
                >
                  <span className="calendar-day__number">{day.getDate()}</span>
                  {(dayNoteCount > 0 || dayTaskCount > 0) && (
                    <span className="calendar-day__dots" aria-hidden="true">
                      {dayTaskCount > 0 && (
                        <span className="calendar-dot calendar-dot--task" />
                      )}
                      {dayNoteCount > 0 && (
                        <span className="calendar-dot calendar-dot--note" />
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="calendar-legend" aria-label="Legende">
            <span>
              <i className="calendar-dot calendar-dot--task" aria-hidden="true" />
              Aufgabe
            </span>
            <span>
              <i className="calendar-dot calendar-dot--note" aria-hidden="true" />
              Notiz
            </span>
          </div>
        </section>

        <aside className="card day-panel" aria-labelledby="day-panel-title">
          <p className="card-kicker">
            {selectedIsToday ? "Heute" : "Ausgewählter Tag"}
          </p>
          <div className="day-panel__date">
            <span className="day-panel__number">{selectedDate.getDate()}</span>
            <div>
              <h2 id="day-panel-title">{selectedWeekday}</h2>
              <p>{selectedMonthYear}</p>
            </div>
          </div>

          <div className="day-panel__section">
            <div className="day-panel__section-head">
              <h3>Aufgaben</h3>
              <span>{selectedTasks.length}</span>
            </div>
            {selectedTasks.length > 0 ? (
              <ul className="day-task-list">
                {selectedTasks.map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      className={`day-task${task.done ? " is-done" : ""}`}
                      onClick={() => onToggleTask(task.id)}
                      aria-pressed={task.done}
                      aria-label={`${task.title} als ${
                        task.done ? "offen" : "erledigt"
                      } markieren`}
                    >
                      <span className="task-box" aria-hidden="true">
                        {task.done && <Check size={13} strokeWidth={2.8} />}
                      </span>
                      <span className="day-task__title">{task.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="day-panel__none">Keine Aufgaben an diesem Tag.</p>
            )}
          </div>

          <div className="day-panel__section">
            <div className="day-panel__section-head">
              <h3>Notizen</h3>
              <span>{selectedNotes.length}</span>
            </div>
            {selectedNotes.length > 0 ? (
              <ul className="day-note-list">
                {selectedNotes.map((note) => (
                  <li key={note.id}>
                    <button
                      type="button"
                      className="day-note"
                      onClick={() => onOpenNote(note.id)}
                    >
                      <FileText size={17} aria-hidden="true" />
                      <span>
                        {note.title.trim() || "Ohne Titel"}
                        <small>
                          {formatTaskDue(
                            toDateKey(new Date(note.updatedAt)),
                            today,
                          )}{" "}
                          · {note.content.trim() ? "Mit Inhalt" : "Leer"}
                        </small>
                      </span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="day-panel__none">Keine Notizen an diesem Tag.</p>
            )}
          </div>

          {selectedNotes.length === 0 && selectedTasks.length === 0 && (
            <div className="day-panel__empty">
              <span aria-hidden="true">
                <CalendarDays size={22} strokeWidth={1.7} />
              </span>
              <p>Dieser Tag ist noch frei.</p>
            </div>
          )}

          <button
            type="button"
            className="text-link day-panel__link"
            onClick={onShowTasks}
          >
            <Plus size={16} aria-hidden="true" />
            Zu den Aufgaben
          </button>
        </aside>
      </div>
    </div>
  );
}
