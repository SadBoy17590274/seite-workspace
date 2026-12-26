import { useEffect, useState } from "react";
import { CalendarView } from "./components/CalendarView";
import { NotesView } from "./components/NotesView";
import { Sidebar } from "./components/Sidebar";
import { TasksView } from "./components/TasksView";
import { TodayView } from "./components/TodayView";
import { Topbar } from "./components/Topbar";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { toDateKey } from "./lib/date";
import { createSeedNotes, createSeedTasks } from "./lib/seed";
import type { Note, SectionId, Task } from "./types";

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `eintrag-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function newestFirst(notes: Note[]): Note[] {
  return [...notes].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export default function App() {
  const [notes, setNotes] = useLocalStorage<Note[]>(
    "seite.notes.v1",
    createSeedNotes,
  );
  const [tasks, setTasks] = useLocalStorage<Task[]>(
    "seite.tasks.v1",
    createSeedTasks,
  );
  const [activeSection, setActiveSection] = useState<SectionId>("today");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(
    () => newestFirst(notes)[0]?.id ?? null,
  );
  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    toDateKey(new Date()),
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeSection]);

  function openSection(section: SectionId) {
    setActiveSection(section);
    if (window.matchMedia("(max-width: 760px)").matches) {
      setSidebarCollapsed(true);
    }
  }

  function handleQuickCapture(text: string): string {
    const lines = text.split(/\r?\n/);
    const firstLine = lines[0].trim();
    const remaining = lines.slice(1).join("\n").trim();
    let title = firstLine;
    let content = remaining;

    if (firstLine.length > 72) {
      title = `${firstLine.slice(0, 69).trimEnd()}…`;
      content = [firstLine, remaining].filter(Boolean).join("\n\n");
    }
    if (!title) title = "Schnelle Notiz";

    const timestamp = new Date().toISOString();
    const note: Note = {
      id: createId(),
      title,
      content,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    setNotes((current) => [note, ...current]);
    setSelectedNoteId(note.id);
    return note.id;
  }

  function handleCreateNote() {
    const timestamp = new Date().toISOString();
    const note: Note = {
      id: createId(),
      title: "",
      content: "",
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    setNotes((current) => [note, ...current]);
    setSelectedNoteId(note.id);
    setActiveSection("notes");
  }

  function handleUpdateNote(
    id: string,
    patch: Partial<Pick<Note, "title" | "content">>,
  ) {
    const timestamp = new Date().toISOString();
    setNotes((current) =>
      current.map((note) =>
        note.id === id ? { ...note, ...patch, updatedAt: timestamp } : note,
      ),
    );
  }

  function handleDeleteNote(id: string) {
    const remaining = notes.filter((note) => note.id !== id);
    setNotes(remaining);
    if (selectedNoteId === id) {
      setSelectedNoteId(newestFirst(remaining)[0]?.id ?? null);
    }
  }

  function handleOpenNote(id: string) {
    setSelectedNoteId(id);
    setActiveSection("notes");
  }

  function handleAddTask(title: string, dueDate: string | null) {
    const task: Task = {
      id: createId(),
      title,
      done: false,
      dueDate,
      createdAt: new Date().toISOString(),
    };
    setTasks((current) => [task, ...current]);
  }

  function handleToggleTask(id: string) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    );
  }

  function handleDeleteTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  return (
    <div
      className={`app${sidebarCollapsed ? " app--sidebar-collapsed" : ""}`}
    >
      <main className="workspace">
        <div className="workspace__inner">
          <Topbar />

          {activeSection === "today" && (
            <TodayView
              notes={notes}
              tasks={tasks}
              onQuickCapture={handleQuickCapture}
              onToggleTask={handleToggleTask}
              onOpenNote={handleOpenNote}
              onShowNotes={() => openSection("notes")}
              onShowTasks={() => openSection("tasks")}
            />
          )}

          {activeSection === "calendar" && (
            <CalendarView
              notes={notes}
              tasks={tasks}
              selectedDateKey={selectedDateKey}
              onSelectDate={setSelectedDateKey}
              onToggleTask={handleToggleTask}
              onOpenNote={handleOpenNote}
              onShowTasks={() => openSection("tasks")}
            />
          )}

          {activeSection === "notes" && (
            <NotesView
              notes={notes}
              selectedNoteId={selectedNoteId}
              onSelectNote={setSelectedNoteId}
              onCreateNote={handleCreateNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeSection === "tasks" && (
            <TasksView
              tasks={tasks}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}
        </div>
      </main>

      <Sidebar
        activeSection={activeSection}
        collapsed={sidebarCollapsed}
        onNavigate={openSection}
        onToggle={() => setSidebarCollapsed((current) => !current)}
      />
    </div>
  );
}
