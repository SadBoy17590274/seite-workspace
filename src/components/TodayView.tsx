import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  PencilLine,
  Sun,
} from "lucide-react";
import type { Note, Task } from "../types";
import {
  formatDateLong,
  formatMonthYear,
  formatNoteDate,
  formatWeekdayLong,
  toDateKey,
} from "../lib/date";
import { PageHeading } from "./PageHeading";

interface TodayViewProps {
  notes: Note[];
  tasks: Task[];
  onQuickCapture: (text: string) => string;
  onToggleTask: (id: string) => void;
  onOpenNote: (id: string) => void;
  onShowNotes: () => void;
  onShowTasks: () => void;
}

function excerpt(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function TodayView({
  notes,
  tasks,
  onQuickCapture,
  onToggleTask,
  onOpenNote,
  onShowNotes,
  onShowTasks,
}: TodayViewProps) {
  const now = new Date();
  const todayKey = toDateKey(now);
  const [quickText, setQuickText] = useState("");
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const quickInputRef = useRef<HTMLTextAreaElement>(null);

  const todayTasks = tasks
    .filter(
      (task) =>
        task.dueDate !== null &&
        (task.dueDate === todayKey ||
          (task.dueDate < todayKey && !task.done)),
    )
    .sort((a, b) => Number(a.done) - Number(b.done));
  const openTodayCount = todayTasks.filter((task) => !task.done).length;
  const doneTodayCount = todayTasks.length - openTodayCount;
  const todayProgress =
    todayTasks.length === 0
      ? 0
      : Math.round((doneTodayCount / todayTasks.length) * 100);
  const visibleTodayTasks = todayTasks.slice(0, 4);

  const recentNotes = [...notes]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    .slice(0, 3);

  const weekday = formatWeekdayLong(now).toLocaleUpperCase("de-DE");

  function handleQuickSubmit() {
    const trimmed = quickText.trim();
    if (!trimmed) return;
    const newId = onQuickCapture(trimmed);
    setQuickText("");
    setSavedNoteId(newId);
    quickInputRef.current?.focus();
  }

  return (
    <div className="view view--today">
      <PageHeading
        eyebrow={formatDateLong(now)}
        title="Heute"
        description="Was heute wichtig ist – Gedanken, Aufgaben und der nächste freie Gedanke an einem Ort."
      />

      <div className="today-grid">
        <div className="today-grid__main">
          <section className="card quick-card" aria-labelledby="quick-title">
            <div className="quick-card__header">
              <div>
                <p className="card-kicker">Schnelle Notiz</p>
                <h2 id="quick-title">Was möchtest du festhalten?</h2>
              </div>
              <span className="quick-card__icon" aria-hidden="true">
                <PencilLine size={20} strokeWidth={1.8} />
              </span>
            </div>

            <textarea
              ref={quickInputRef}
              className="quick-card__input"
              value={quickText}
              onChange={(event) => {
                setQuickText(event.target.value);
                if (savedNoteId) setSavedNoteId(null);
              }}
              onKeyDown={(event) => {
                if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                  event.preventDefault();
                  handleQuickSubmit();
                }
              }}
              placeholder="Schreib den ersten Gedanken auf …"
              aria-labelledby="quick-title"
              rows={4}
              spellCheck
            />

            <div className="quick-card__footer">
              {savedNoteId ? (
                <div className="quick-card__saved" role="status">
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>Notiz gespeichert.</span>
                  <button
                    type="button"
                    className="quick-card__open"
                    onClick={() => onOpenNote(savedNoteId)}
                  >
                    Öffnen
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <span className="quick-card__hint">
                  Strg + Enter zum Speichern
                </span>
              )}
              <button
                type="button"
                className="button button--dark quick-card__submit"
                onClick={handleQuickSubmit}
                disabled={!quickText.trim()}
              >
                Notiz speichern
                <ArrowUpRight size={17} aria-hidden="true" />
              </button>
            </div>
          </section>

          <section className="card recent-card" aria-labelledby="recent-title">
            <div className="section-head">
              <div>
                <p className="card-kicker">Deine Notizen</p>
                <h2 id="recent-title">Zuletzt bearbeitet</h2>
              </div>
              <button type="button" className="text-link" onClick={onShowNotes}>
                Alle ansehen
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </div>

            {recentNotes.length > 0 ? (
              <div className="recent-list">
                {recentNotes.map((note) => (
                  <button
                    key={note.id}
                    type="button"
                    className="recent-note"
                    onClick={() => onOpenNote(note.id)}
                  >
                    <span className="recent-note__mark" aria-hidden="true" />
                    <span className="recent-note__text">
                      <span className="recent-note__title">
                        {note.title.trim() || "Ohne Titel"}
                      </span>
                      <span className="recent-note__preview">
                        {excerpt(note.content) || "Noch kein Inhalt"}
                      </span>
                    </span>
                    <span className="recent-note__date">
                      {formatNoteDate(note.updatedAt, now)}
                    </span>
                    <ArrowRight
                      className="recent-note__arrow"
                      size={17}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-inline">
                <p>Deine erste Notiz wartet noch auf dich.</p>
                <button
                  type="button"
                  className="button button--light"
                  onClick={onShowNotes}
                >
                  Notizen öffnen
                </button>
              </div>
            )}
          </section>
        </div>

        <div className="today-grid__side">
          <article className="date-card" aria-label="Heutiges Datum">
            <div className="date-card__top">
              <span>{formatMonthYear(now)}</span>
              <Sun size={21} strokeWidth={1.8} aria-hidden="true" />
            </div>
            <div className="date-card__body">
              <span className="date-card__day">{now.getDate()}</span>
              <div className="date-card__meta">
                <span className="date-card__weekday">{weekday}</span>
                <span className="date-card__caption">Ein Tag, eine Seite.</span>
              </div>
            </div>
            <div className="date-card__arc" aria-hidden="true" />
          </article>

          <section className="card focus-card" aria-labelledby="focus-title">
            <div className="focus-card__head">
              <div>
                <p className="card-kicker">Für heute</p>
                <h2 id="focus-title">Im Fokus</h2>
              </div>
              <span className="count-pill">
                {openTodayCount} offen
              </span>
            </div>

            <div
              className="focus-progress"
              role="progressbar"
              aria-label="Erledigte Aufgaben heute"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={todayProgress}
            >
              <span style={{ width: `${todayProgress}%` }} />
            </div>
            <p className="focus-card__summary">
              {todayTasks.length === 0
                ? "Für heute ist noch nichts geplant."
                : doneTodayCount === todayTasks.length
                  ? "Alles für heute erledigt."
                  : `${doneTodayCount} von ${todayTasks.length} Aufgaben erledigt`}
            </p>

            {visibleTodayTasks.length > 0 ? (
              <ul className="focus-list">
                {visibleTodayTasks.map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      className={`focus-task${task.done ? " is-done" : ""}`}
                      onClick={() => onToggleTask(task.id)}
                      aria-pressed={task.done}
                      aria-label={`${task.title} als ${
                        task.done ? "offen" : "erledigt"
                      } markieren`}
                    >
                      <span className="task-box" aria-hidden="true">
                        {task.done && <Check size={13} strokeWidth={2.8} />}
                      </span>
                      <span className="focus-task__title">{task.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="focus-card__empty">
                Notiere eine Aufgabe im Bereich „Aufgaben“ und sie erscheint
                hier.
              </p>
            )}

            <button
              type="button"
              className="text-link focus-card__link"
              onClick={onShowTasks}
            >
              Alle Aufgaben ansehen
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
