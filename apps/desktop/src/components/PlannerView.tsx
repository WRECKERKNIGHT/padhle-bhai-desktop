import { useState } from "react";
import { ArrowRight, BookOpen, ClipboardList, Clock3, NotebookPen, RotateCcw, Sparkles, Timer } from "lucide-react";
import { examBySlug } from "../lib/data";
import { daysLeft } from "../lib/planner";
import type { PlanKind, Planner } from "../lib/types";

const kindMeta: Record<PlanKind, { label: string; icon: typeof BookOpen }> = {
  lecture: { label: "Lecture", icon: BookOpen },
  notes: { label: "Notes", icon: NotebookPen },
  practice: { label: "Practice", icon: ClipboardList },
  pyq: { label: "PYQ-style", icon: Sparkles },
  revision: { label: "Revision", icon: BookOpen },
  mock: { label: "Mock", icon: ClipboardList },
  focus: { label: "Focus", icon: Timer },
  rest: { label: "Reset", icon: Clock3 },
};

type PlannerViewProps = {
  planner: Planner;
  onToggleBlock: (dayId: string, blockId: string) => void;
  onRegenerate: (instruction: string) => void;
  onLighten: (dayIndex: number) => void;
  onAddMock: (dayIndex: number) => void;
};

export function PlannerView({ planner, onToggleBlock, onRegenerate, onLighten, onAddMock }: PlannerViewProps) {
  const [dayIndex, setDayIndex] = useState(0);
  const [instruction, setInstruction] = useState("");
  const selectedDay = planner.days[dayIndex] ?? planner.days[0];
  const left = daysLeft(planner.targetDate);
  const exam = examBySlug(planner.exam);

  return (
    <div className="view-stack">
      <header className="view-heading">
        <div>
          <p className="eyebrow">Planner · {exam.name}</p>
          <h1>Made from your starting point.</h1>
          <p className="subtle">{planner.intent}</p>
        </div>
        <div className="heading-pills">
          <span>{planner.level}</span>
          <span>{planner.pace} pace</span>
          <span>{left === null ? "Open timeline" : `${left} days left`}</span>
        </div>
      </header>

      <section className="planner-toolbar">
        <form
          className="regen-form"
          onSubmit={(event) => {
            event.preventDefault();
            onRegenerate(instruction);
            setInstruction("");
          }}
        >
          <input
            value={instruction}
            onChange={(event) => setInstruction(event.target.value)}
            placeholder="Example: keep Monday light and add a mock on Sunday"
            aria-label="Plan instruction"
          />
          <button type="submit" className="primary-button">
            Rebuild <RotateCcw size={15} />
          </button>
        </form>
      </section>

      <div className="planner-layout">
        <nav className="day-tabs" aria-label="Planner days">
          {planner.days.map((day, index) => {
            const done = day.blocks.filter((block) => block.done).length;
            return (
              <button
                type="button"
                key={day.id}
                className={`day-tab ${index === dayIndex ? "day-tab-active" : ""}`}
                onClick={() => setDayIndex(index)}
                aria-current={index === dayIndex ? "true" : undefined}
              >
                <span>{day.label}</span>
                <small>{done}/{day.blocks.length} done</small>
              </button>
            );
          })}
        </nav>

        <section className="day-detail">
          <div className="day-detail-head">
            <div>
              <p className="eyebrow">{selectedDay.label}</p>
              <h2>{selectedDay.blocks.length} blocks · {selectedDay.blocks.reduce((sum, block) => sum + block.minutes, 0)} min</h2>
            </div>
            <div className="day-actions">
              <button type="button" className="ghost-button" onClick={() => onLighten(dayIndex)}>Lighten day</button>
              <button type="button" className="ghost-button" onClick={() => onAddMock(dayIndex)}>Add mock</button>
            </div>
          </div>

          <div className="block-list">
            {selectedDay.blocks.map((block) => {
              const meta = kindMeta[block.kind];
              const Icon = meta.icon;
              return (
                <article className={`plan-block ${block.done ? "plan-block-done" : ""}`} key={block.id}>
                  <button
                    type="button"
                    className="block-check"
                    onClick={() => onToggleBlock(selectedDay.id, block.id)}
                    aria-pressed={block.done}
                    aria-label={`${block.done ? "Mark not done" : "Mark done"}: ${block.title}`}
                  >
                    {block.done ? <Sparkles size={15} /> : <span className="empty-check" />}
                  </button>
                  <div className="block-icon"><Icon size={18} /></div>
                  <div className="block-body">
                    <strong>{block.title}</strong>
                    <span>{block.subject} · {block.minutes} min · {meta.label}</span>
                    {block.note ? <small>{block.note}</small> : null}
                  </div>
                </article>
              );
            })}
          </div>

          <button type="button" className="text-button planner-next" onClick={() => setDayIndex((dayIndex + 1) % planner.days.length)}>
            Next day <ArrowRight size={15} />
          </button>
        </section>
      </div>
    </div>
  );
}
