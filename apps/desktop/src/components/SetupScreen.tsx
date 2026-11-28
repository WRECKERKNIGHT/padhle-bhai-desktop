import { useState, type FormEvent } from "react";
import { ArrowRight, ShieldCheck, Target } from "lucide-react";
import { LogoMark } from "./LogoMark";
import { exams, subjectsForExam } from "../lib/data";
import type { Profile } from "../lib/types";

const dateAfterDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const levels = ["Just starting", "Some chapters done", "Revision mode", "Mock-test mode"];

type SetupScreenProps = {
  onStart: (profile: Profile) => void;
  onOpenAccount?: () => void;
};

export function SetupScreen({ onStart, onOpenAccount }: SetupScreenProps) {
  const [form, setForm] = useState<Profile>(() => ({
    name: "",
    exam: "jee-main",
    klass: "Class 12",
    level: "Just starting",
    targetDate: dateAfterDays(120),
    weakSubjects: [],
    minutesPerDay: 90,
    daysPerWeek: 6,
    intent: "",
  }));
  const [error, setError] = useState("");
  const subjects = subjectsForExam(form.exam);

  const update = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setError("");
  };

  const toggleSubject = (subject: string) => {
    const weakSubjects = form.weakSubjects.includes(subject)
      ? form.weakSubjects.filter((item) => item !== subject)
      : [...form.weakSubjects, subject];
    update("weakSubjects", weakSubjects);
  };

  const changeExam = (slug: string) => {
    const allowed = subjectsForExam(slug);
    setForm((previous) => ({
      ...previous,
      exam: slug,
      weakSubjects: previous.weakSubjects.filter((subject) => allowed.includes(subject)),
    }));
    setError("");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const target = new Date(`${form.targetDate}T23:59:59`);
    if (Number.isNaN(target.getTime()) || target <= new Date()) {
      setError("Choose a target date in the future.");
      return;
    }
    onStart({ ...form, name: form.name.trim() || "Student" });
  };

  return (
    <main className="setup-shell">
      <section className="setup-intro">
        <div className="brand-lockup">
          <span className="brand-mark"><LogoMark /></span>
          <div>
            <p className="eyebrow">Padhle Mittar · desktop desk</p>
            <h1>Study from the first step, not from pressure.</h1>
          </div>
        </div>
        <p className="setup-copy">
          Tell me where you are starting. I will build a calm weekly sequence around lectures, practice, PYQ-style sets and revision — saved locally first, with optional account sync.
        </p>
        <div className="trust-list">
          <span><ShieldCheck size={16} /> Local first</span>
          <span><Target size={16} /> No screen or keystroke capture</span>
          <span><ArrowRight size={16} /> Positive pace, no streak threats</span>
        </div>
        {onOpenAccount ? (
          <button type="button" className="text-button" onClick={onOpenAccount}>Sign in to save to your account</button>
        ) : null}
      </section>

      <form className="setup-card" onSubmit={submit}>
        <div className="setup-card-head">
          <p className="eyebrow">Start here</p>
          <h2>Your study desk</h2>
        </div>

        <div className="field-grid">
          <label className="field">
            <span>Name</span>
            <input
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="What should I call you?"
              autoComplete="name"
            />
          </label>

          <label className="field">
            <span>Exam</span>
            <select value={form.exam} onChange={(event) => changeExam(event.target.value)}>
              {exams.map((exam) => (
                <option key={exam.slug} value={exam.slug}>
                  {exam.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Class / year</span>
            <input value={form.klass} onChange={(event) => update("klass", event.target.value)} placeholder="Class 12" />
          </label>

          <label className="field">
            <span>Starting point</span>
            <select value={form.level} onChange={(event) => update("level", event.target.value)}>
              {levels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Target date</span>
            <input type="date" value={form.targetDate} onChange={(event) => update("targetDate", event.target.value)} />
          </label>

          <label className="field">
            <span>Minutes per study day</span>
            <input
              type="number"
              min={30}
              max={240}
              step={15}
              value={form.minutesPerDay}
              onChange={(event) => update("minutesPerDay", Number(event.target.value))}
            />
          </label>
        </div>

        <label className="field range-field">
          <span>Study days per week · {form.daysPerWeek}</span>
          <input
            type="range"
            min={3}
            max={7}
            value={form.daysPerWeek}
            onChange={(event) => update("daysPerWeek", Number(event.target.value))}
          />
        </label>

        <fieldset className="subject-field">
          <legend>Subjects that need extra care</legend>
          <div className="chip-row">
            {subjects.map((subject) => (
              <button
                type="button"
                key={subject}
                className={`chip ${form.weakSubjects.includes(subject) ? "chip-selected" : ""}`}
                onClick={() => toggleSubject(subject)}
                aria-pressed={form.weakSubjects.includes(subject)}
              >
                {subject}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="field">
          <span>Anything else I should know?</span>
          <textarea
            value={form.intent}
            onChange={(event) => update("intent", event.target.value)}
            placeholder="Example: watch lectures for new chapters and keep Monday light"
            rows={3}
          />
        </label>

        {error ? <p className="form-error" role="alert">{error}</p> : null}

        <button type="submit" className="primary-button setup-submit">
          Build my desk <ArrowRight size={17} />
        </button>
      </form>
    </main>
  );
}
