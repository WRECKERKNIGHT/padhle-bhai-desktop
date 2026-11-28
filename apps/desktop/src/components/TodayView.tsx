import { ArrowRight, BookOpen, ClipboardList, Clock3, NotebookPen, Sparkles, Timer } from "lucide-react";
import { examBySlug } from "../lib/data";
import { daysLeft, nextBlock, plannerProgress } from "../lib/planner";
import type { PlanKind, Planner, View } from "../lib/types";

const kindIcons: Record<PlanKind, typeof BookOpen> = {
  lecture: BookOpen,
  notes: NotebookPen,
  practice: ClipboardList,
  pyq: Sparkles,
  revision: BookOpen,
  mock: ClipboardList,
  focus: Timer,
  rest: Clock3,
};

type TodayViewProps = {
  planner: Planner;
  focusMinutes: number;
  onToggleBlock: (dayId: string, blockId: string) => void;
  onOpenAssistant: () => void;
  onFocus: (minutes: number) => void;
  onViewChange: (view: View) => void;
};

export function TodayView({ planner, focusMinutes, onToggleBlock, onOpenAssistant, onFocus, onViewChange }: TodayViewProps) {
  const progress = plannerProgress(planner);
  const upcoming = nextBlock(planner);
  const upcomingDay = planner.days.find((day) => day.blocks.some((block) => block.id === upcoming?.id));
  const left = daysLeft(planner.targetDate);
  const exam = examBySlug(planner.exam);
  const Icon = upcoming ? kindIcons[upcoming.kind] : Sparkles;

  return (
    <div className="view-stack">
      <header className="view-heading">
        <div>
          <p className="eyebrow">Today · {exam.name}</p>
          <h1>Steady beats rushed.</h1>
          <p className="subtle">No guilt, no streak threat. Just the next useful block.</p>
        </div>
        <button type="button" className="ghost-button" onClick={onOpenAssistant}>
          <Sparkles size={16} /> Ask local assistant
        </button>
      </header>

      <section className="stat-grid" aria-label="Progress summary">
        <article className="stat-card lime-card">
          <span className="stat-label">Blocks done</span>
          <strong>{progress.done}<small>/{progress.total}</small></strong>
          <span className="stat-foot">{progress.percent}% of this plan</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Focused minutes</span>
          <strong>{focusMinutes}</strong>
          <span className="stat-foot">Logged on this device</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Days left</span>
          <strong>{left ?? "—"}</strong>
          <span className="stat-foot">To your target date</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Pace</span>
          <strong className="pace-value">{planner.pace}</strong>
          <span className="stat-foot">Matched to your starting point</span>
        </article>
      </section>

      <section className="next-card">
        <div className="next-card-main">
          <div className="next-icon"><Icon size={22} /></div>
          <div>
            <p className="eyebrow">Next block</p>
            <h2>{upcoming ? upcoming.title : "Week complete"}</h2>
            <p className="subtle">
              {upcoming
                ? `${upcoming.minutes} min · ${upcoming.subject}${upcoming.note ? ` · ${upcoming.note}` : ""}`
                : "Every block is done. Rebuild the plan when you're ready for the next round."}
            </p>
          </div>
        </div>
        <div className="next-actions">
          {upcoming && upcomingDay ? (
            <button type="button" className="primary-button" onClick={() => onToggleBlock(upcomingDay.id, upcoming.id)}>
              Mark done <ArrowRight size={16} />
            </button>
          ) : null}
          <button type="button" className="ghost-button" onClick={() => onFocus(25)}>
            <Timer size={16} /> Focus 25
          </button>
        </div>
      </section>

      <section className="week-panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">This week</p>
            <h2>Your map, one day at a time</h2>
          </div>
          <button type="button" className="text-button" onClick={() => onViewChange("planner")}>
            Open planner <ArrowRight size={15} />
          </button>
        </div>
        <div className="week-strip">
          {planner.days.map((day) => {
            const done = day.blocks.filter((block) => block.done).length;
            const minutes = day.blocks.reduce((sum, block) => sum + block.minutes, 0);
            return (
              <div className="day-mini" key={day.id}>
                <span className="day-mini-label">{day.label}</span>
                <strong>{done}/{day.blocks.length}</strong>
                <div className="mini-track"><span style={{ width: `${day.blocks.length ? (done / day.blocks.length) * 100 : 0}%` }} /></div>
                <small>{minutes} min</small>
              </div>
            );
          })}
        </div>
      </section>

      <section className="quick-panel">
        <button type="button" className="quick-action" onClick={() => onViewChange("practice")}>
          <ClipboardList size={20} />
          <span><strong>Quick practice</strong><small>Five PYQ-style questions</small></span>
        </button>
        <button type="button" className="quick-action" onClick={() => onViewChange("notes")}>
          <NotebookPen size={20} />
          <span><strong>Notes</strong><small>Save a formula or reminder</small></span>
        </button>
        <button type="button" className="quick-action" onClick={() => onFocus(50)}>
          <Timer size={20} />
          <span><strong>Deep focus</strong><small>Fifty quiet minutes</small></span>
        </button>
      </section>
    </div>
  );
}
