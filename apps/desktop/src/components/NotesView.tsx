import { useState, type FormEvent } from "react";
import { NotebookPen, Trash2 } from "lucide-react";
import { subjectsForExam } from "../lib/data";
import type { Note } from "../lib/types";

type NotesViewProps = {
  examSlug: string;
  notes: Note[];
  onAdd: (title: string, body: string, subject: string) => void;
  onDelete: (id: string) => void;
};

const formatTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Saved locally";
  return date.toLocaleString([], { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
};

export function NotesView({ examSlug, notes, onAdd, onDelete }: NotesViewProps) {
  const subjects = subjectsForExam(examSlug);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(subjects[0] ?? "General");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!body.trim()) {
      setError("Write something before saving.");
      return;
    }
    onAdd(title, body, subject);
    setTitle("");
    setBody("");
    setError("");
  };

  return (
    <div className="view-stack">
      <header className="view-heading">
        <div>
          <p className="eyebrow">Notes · local only</p>
          <h1>Keep the small things close.</h1>
          <p className="subtle">Formulas, reminders, teacher hints — stored on this device only.</p>
        </div>
      </header>

      <div className="notes-layout">
        <form className="note-composer" onSubmit={submit}>
          <div className="field-grid">
            <label className="field">
              <span>Title</span>
              <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Example: Kirchhoff shortcut" />
            </label>
            <label className="field">
              <span>Subject</span>
              <select value={subject} onChange={(event) => setSubject(event.target.value)}>
                {subjects.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <span>Note</span>
            <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={7} placeholder="Write the idea in your own words..." />
          </label>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <button type="submit" className="primary-button"><NotebookPen size={16} /> Save note</button>
        </form>

        <section className="note-list">
          <div className="section-head">
            <div>
              <p className="eyebrow">Saved notes</p>
              <h2>{notes.length} on this device</h2>
            </div>
          </div>
          {notes.length === 0 ? (
            <div className="empty-state compact-empty">
              <NotebookPen size={24} />
              <h3>Nothing saved yet</h3>
              <p className="subtle">Your first note will appear here.</p>
            </div>
          ) : (
            notes.map((note) => (
              <article className="note-card" key={note.id}>
                <div className="note-card-head">
                  <div>
                    <p className="eyebrow">{note.subject}</p>
                    <h3>{note.title}</h3>
                  </div>
                  <button type="button" className="icon-button" onClick={() => onDelete(note.id)} aria-label={`Delete note ${note.title}`}>
                    <Trash2 size={16} />
                  </button>
                </div>
                <p>{note.body}</p>
                <small>{formatTime(note.createdAt)}</small>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
