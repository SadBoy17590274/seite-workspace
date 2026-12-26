import type { Note, Task } from "../types";
import { addDays, toDateKey } from "./date";

function at(base: Date, daysAgo: number, hour: number, minute: number): string {
  const date = new Date(base);
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export function createSeedNotes(now = new Date()): Note[] {
  return [
    {
      id: "welcome-note",
      title: "Willkommen bei seite.",
      content: [
        "Dies ist dein ruhiger Ort für Gedanken, Pläne und alles, was bleiben soll.",
        "",
        "• Halte auf „Heute“ eine schnelle Notiz fest.",
        "• Wechsle rechts zwischen Heute, Kalender, Notizen und Aufgaben.",
        "• Mit dem Pfeil oben klappst du die Leiste ein.",
        "",
        "Alles, was du schreibst, bleibt lokal in deinem Browser gespeichert.",
      ].join("\n"),
      createdAt: at(now, 0, 9, 15),
      updatedAt: now.toISOString(),
    },
    {
      id: "ideas-note",
      title: "Ideen für die nächste Woche",
      content: [
        "Drei Dinge, die ich ausprobieren möchte:",
        "",
        "– Morgens zehn Minuten ohne Handy beginnen",
        "– Den Schreibtisch einmal richtig aufräumen",
        "– Einen langen Spaziergang ohne Ziel machen",
      ].join("\n"),
      createdAt: at(now, 2, 18, 40),
      updatedAt: at(now, 1, 19, 20),
    },
    {
      id: "book-note",
      title: "Buchnotizen · Dezember",
      content: [
        "„Aufmerksamkeit ist die höflichste Form der Großzügigkeit.“",
        "",
        "Notiert aus Kapitel 4 – nachlesen und auf der nächsten Seite ergänzen.",
      ].join("\n"),
      createdAt: at(now, 5, 20, 5),
      updatedAt: at(now, 3, 21, 10),
    },
  ];
}

export function createSeedTasks(now = new Date()): Task[] {
  const today = new Date(now);
  const upcoming = addDays(today, 2);
  const later = addDays(today, 5);

  return [
    {
      id: "task-planning",
      title: "Wochenplanung abschließen",
      done: false,
      dueDate: toDateKey(today),
      createdAt: now.toISOString(),
    },
    {
      id: "task-groceries",
      title: "Einkaufsliste ergänzen",
      done: false,
      dueDate: toDateKey(today),
      createdAt: now.toISOString(),
    },
    {
      id: "task-callback",
      title: "Rückruf erledigen",
      done: true,
      dueDate: toDateKey(today),
      createdAt: now.toISOString(),
    },
    {
      id: "task-gifts",
      title: "Geschenkideen notieren",
      done: false,
      dueDate: toDateKey(upcoming),
      createdAt: now.toISOString(),
    },
    {
      id: "task-review",
      title: "Jahresrückblick schreiben",
      done: false,
      dueDate: toDateKey(later),
      createdAt: now.toISOString(),
    },
  ];
}
