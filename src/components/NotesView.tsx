import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  FileText,
  NotebookPen,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { Note } from "../types";
import { formatNoteDate } from "../lib/date";
import { PageHeading } from "./PageHeading";

interface NotesViewProps {
  notes: Note[];
  selectedNoteId: string | null;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
  onUpdateNote: (
    id: string,
    patch: Partial<Pick<Note, "title" | "content">>,
  ) => void;
  onDeleteNote: (id: string) => void;
}

function previewOf(content: string): string {
  const compact = content.replace(/\s+/g, " ").trim();
  return compact || "Noch kein Inhalt";
}

export function NotesView({
  notes,
  selectedNoteId,
  onSelectNote,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
}: NotesViewProps) {
  const now = new Date();
  const [query, setQuery] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const sortedNotes = useMemo(
    () =>
      [...notes].sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    [notes],
  );

  const normalizedQuery = query.trim().toLocaleLowerCase("de-DE");
  const filteredNotes = normalizedQuery
    ? sortedNotes.filter((note) =>
        `${note.title}\n${note.content}`
          .toLocaleLowerCase("de-DE")
          .includes(normalizedQuery),
      )
    : sortedNotes;

  const selectedNote =
    notes.find((note) => note.id === selectedNoteId) ?? null;
  const wordCount = selectedNote
    ? selectedNote.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  useEffect(() => {
    setConfirmDelete(false);
  }, [selectedNoteId]);

  useEffect(() => {
    if (selectedNote && !selectedNote.title && !selectedNote.content) {
      titleInputRef.current?.focus();
    }
    // Only focus when a different note is selected, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedNoteId]);

  function handleDelete() {
    if (!selectedNote) return;
    onDeleteNote(selectedNote.id);
    setConfirmDelete(false);
  }

  function handleCreateNote() {
    setQuery("");
    onCreateNote();
  }

  return (
    <div className="view view--notes">
      <PageHeading
        eyebrow="Dein Archiv"
        title="Notizen"
        description="Gedanken, Ideen und Fundstücke. Schreib einfach los – alles wird automatisch gespeichert."
      />

      <div className="notes-layout">
        <aside className="card notes-list-panel" aria-label="Notizenliste">
          <button
            type="button"
            className="button button--dark notes-new-button"
            onClick={handleCreateNote}
          >
            <Plus size={18} strokeWidth={2.2} aria-hidden="true" />
            Neue Notiz
          </button>

          <div className="notes-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Notizen durchsuchen"
              aria-label="Notizen durchsuchen"
            />
            {query && (
              <button
                type="button"
                className="notes-search__clear"
                onClick={() => setQuery("")}
                aria-label="Suche leeren"
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="notes-list__meta">
            <span>
              {normalizedQuery
                ? `${filteredNotes.length} ${
                    filteredNotes.length === 1 ? "Treffer" : "Treffer"
                  }`
                : "Alle Notizen"}
            </span>
            <span>{notes.length}</span>
          </div>

          {filteredNotes.length > 0 ? (
            <div className="notes-list">
              {filteredNotes.map((note) => {
                const active = note.id === selectedNoteId;
                return (
                  <button
                    key={note.id}
                    type="button"
                    className={`note-item${active ? " is-active" : ""}`}
                    onClick={() => onSelectNote(note.id)}
                    aria-current={active ? "true" : undefined}
                  >
                    <span className="note-item__title">
                      {note.title.trim() || "Ohne Titel"}
                    </span>
                    <span className="note-item__preview">
                      {previewOf(note.content)}
                    </span>
                    <span className="note-item__date">
                      {formatNoteDate(note.updatedAt, now)}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="notes-list__empty">
              <span aria-hidden="true">
                <Search size={20} strokeWidth={1.7} />
              </span>
              <p>
                {normalizedQuery
                  ? "Keine Notiz passt zu deiner Suche."
                  : "Noch keine Notizen vorhanden."}
              </p>
              {normalizedQuery && (
                <button
                  type="button"
                  className="text-link"
                  onClick={() => setQuery("")}
                >
                  Suche zurücksetzen
                </button>
              )}
            </div>
          )}
        </aside>

        <section className="card note-editor" aria-label="Notiz-Editor">
          {selectedNote ? (
            <>
              <div className="note-editor__top">
                <div className="note-editor__meta">
                  <span className="note-editor__badge">
                    <FileText size={14} aria-hidden="true" />
                    Notiz
                  </span>
                  <span>
                    Bearbeitet{" "}
                    {formatNoteDate(selectedNote.updatedAt, now).toLocaleLowerCase(
                      "de-DE",
                    )}
                  </span>
                </div>

                {confirmDelete ? (
                  <div
                    className="delete-confirm"
                    role="group"
                    aria-label="Löschen bestätigen"
                  >
                    <span>Notiz löschen?</span>
                    <button
                      type="button"
                      className="delete-confirm__yes"
                      onClick={handleDelete}
                    >
                      Endgültig löschen
                    </button>
                    <button
                      type="button"
                      className="delete-confirm__cancel"
                      onClick={() => setConfirmDelete(false)}
                      aria-label="Löschen abbrechen"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="note-editor__delete"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    Löschen
                  </button>
                )}
              </div>

              <input
                ref={titleInputRef}
                className="note-editor__title"
                value={selectedNote.title}
                onChange={(event) =>
                  onUpdateNote(selectedNote.id, { title: event.target.value })
                }
                placeholder="Ohne Titel"
                aria-label="Titel der Notiz"
                maxLength={120}
                autoComplete="off"
                spellCheck
              />
              <textarea
                className="note-editor__content"
                value={selectedNote.content}
                onChange={(event) =>
                  onUpdateNote(selectedNote.id, { content: event.target.value })
                }
                placeholder="Beginne zu schreiben …"
                aria-label="Inhalt der Notiz"
                spellCheck
              />
              <footer className="note-editor__footer">
                <span>
                  {wordCount} {wordCount === 1 ? "Wort" : "Wörter"}
                </span>
                <span className="note-editor__saved" role="status">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Automatisch gespeichert
                </span>
              </footer>
            </>
          ) : (
            <div className="note-editor__empty">
              <span className="note-editor__empty-icon" aria-hidden="true">
                <NotebookPen size={30} strokeWidth={1.6} />
              </span>
              <h2>Eine leere Seite wartet.</h2>
              <p>
                Halte einen Gedanken fest, bevor er weiterzieht. Deine Notiz
                wird automatisch auf diesem Gerät gespeichert.
              </p>
              <button
                type="button"
                className="button button--dark"
                onClick={handleCreateNote}
              >
                <Plus size={18} strokeWidth={2.2} aria-hidden="true" />
                Erste Notiz schreiben
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
