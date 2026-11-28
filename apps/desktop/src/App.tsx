import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, CalendarDays, ClipboardList, Cloud, Command, NotebookPen, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { AccountPanel } from "./components/AccountPanel";
import { FocusPanel } from "./components/FocusPanel";
import { LogoMark } from "./components/LogoMark";
import { NotesView } from "./components/NotesView";
import { PlannerView } from "./components/PlannerView";
import { PracticeView } from "./components/PracticeView";
import { SetupScreen } from "./components/SetupScreen";
import { ToolbarAssistant } from "./components/ToolbarAssistant";
import { TodayView } from "./components/TodayView";
import { interpretCommand } from "./lib/assistant";
import { examBySlug } from "./lib/data";
import { daysLeft } from "./lib/planner";
import type { AssistantMessage, Profile, View } from "./lib/types";
import { useDeskSync } from "./state/useDeskSync";
import { useStudyDesk } from "./state/useStudyDesk";

const navItems: { view: View; label: string; icon: typeof BookOpen }[] = [
  { view: "today", label: "Today", icon: CalendarDays },
  { view: "planner", label: "Planner", icon: BookOpen },
  { view: "practice", label: "Practice", icon: ClipboardList },
  { view: "notes", label: "Notes", icon: NotebookPen },
];

const id = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

const welcomeMessage = (): AssistantMessage => ({
  id: "welcome",
  role: "assistant",
  text: "Hi — I'm local to this desk. I can rebuild your plan, lighten a day, add a mock, set a focus block, save a note or point you to practice. I only use what you type and what you save here.",
  at: new Date().toISOString(),
});

export default function App() {
  const desk = useStudyDesk();
  const sync = useDeskSync(desk);
  const [view, setView] = useState<View>("today");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [presetMinutes, setPresetMinutes] = useState(25);
  const [messages, setMessages] = useState<AssistantMessage[]>(welcomeMessageArray);
  const assistantTriggerRef = useRef<HTMLButtonElement>(null);

  const openAssistant = () => setAssistantOpen(true);
  const closeAssistant = useCallback(() => {
    setAssistantOpen(false);
    assistantTriggerRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setAssistantOpen((previous) => !previous);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  if (!desk.hydrated) {
    return <main className="hydrating"><span className="brand-mark"><LogoMark /></span><p>Opening your desk...</p></main>;
  }

  if (!desk.profile || !desk.planner) {
    const handleStart = (profile: Profile) => {
      desk.start(profile);
      setView("today");
      setMessages([welcomeMessage()]);
    };
    return (
      <>
        <SetupScreen onStart={handleStart} onOpenAccount={() => setAccountOpen(true)} />
        <AccountPanel open={accountOpen} onClose={() => setAccountOpen(false)} sync={sync} />
      </>
    );
  }

  const exam = examBySlug(desk.planner.exam);
  const left = daysLeft(desk.planner.targetDate);

  const sendAssistantMessage = (text: string) => {
    const userMessage: AssistantMessage = { id: id(), role: "user", text, at: new Date().toISOString() };
    const result = interpretCommand(text, desk.planner);
    let reply = result.reply;

    switch (result.action.type) {
      case "plan":
        reply = `${desk.regenerate(result.action.instruction)} ${reply}`;
        setView("planner");
        break;
      case "lightDay":
        reply = `${desk.lighten(result.action.dayIndex)} ${reply}`;
        setView("planner");
        break;
      case "mockDay":
        reply = `${desk.addMock(result.action.dayIndex)} ${reply}`;
        setView("planner");
        break;
      case "focus":
        setPresetMinutes(result.action.minutes);
        break;
      case "note":
        desk.addNote("Assistant note", result.action.text, "General");
        break;
      case "view":
        setView(result.action.view);
        break;
      case "next":
      case "summary":
        setView("today");
        break;
      case "none":
        break;
    }

    setMessages((previous) => [...previous, userMessage, { id: id(), role: "assistant", text: reply, at: new Date().toISOString() }]);
  };

  const resetDesk = () => {
    if (!window.confirm("Reset all local desk data? This cannot be undone.")) return;
    desk.reset();
    setView("today");
    setMessages([welcomeMessage()]);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup sidebar-brand">
          <span className="brand-mark"><LogoMark /></span>
          <div>
            <strong>Padhle Mittar</strong>
            <span>Desktop desk</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.view}
                className={`nav-item ${view === item.view ? "nav-item-active" : ""}`}
                onClick={() => setView(item.view)}
                aria-current={view === item.view ? "page" : undefined}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-profile">
          <p className="eyebrow">Studying for</p>
          <strong>{exam.name}</strong>
          <span>{desk.profile.name} · {desk.profile.level}</span>
          <button type="button" className="text-button" onClick={() => setAccountOpen(true)}>
            <Cloud size={14} /> {sync.session ? sync.session.user.email ?? "Account" : "Account & cloud save"}
          </button>
          <button type="button" className="text-button" onClick={resetDesk}>
            <RotateCcw size={14} /> Reset local data
          </button>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-context">
            <span className="status-dot" />
            <span>{left === null ? "Open timeline" : `${left} days to target`}</span>
            <span className="topbar-divider">·</span>
            <span>{desk.focusMinutes} focused minutes</span>
          </div>
          <div className="topbar-actions">
            <button
              type="button"
              className="ghost-button"
              onClick={() => setAccountOpen(true)}
              aria-label="Open account and cloud save"
              title={sync.message ?? "Account and cloud save"}
            >
              <Cloud size={15} />
              {!sync.configured
                ? "Local"
                : !sync.session
                  ? "Sign in"
                  : sync.status === "saving"
                    ? "Saving"
                    : sync.status === "error"
                      ? "Sync issue"
                      : "Synced"}
            </button>
            <button type="button" className="assistant-trigger" onClick={openAssistant} ref={assistantTriggerRef}>
              <Sparkles size={16} />
              <span>Assistant</span>
              <kbd><Command size={12} /> K</kbd>
            </button>
          </div>
        </header>

        <main className="content">
          {view === "today" ? (
            <TodayView
              planner={desk.planner}
              focusMinutes={desk.focusMinutes}
              onToggleBlock={desk.togglePlannerItem}
              onOpenAssistant={openAssistant}
              onFocus={setPresetMinutes}
              onViewChange={setView}
            />
          ) : null}
          {view === "planner" ? (
            <PlannerView
              planner={desk.planner}
              onToggleBlock={desk.togglePlannerItem}
              onRegenerate={desk.regenerate}
              onLighten={desk.lighten}
              onAddMock={desk.addMock}
            />
          ) : null}
          {view === "practice" ? <PracticeView examSlug={desk.planner.exam} onComplete={desk.recordPractice} /> : null}
          {view === "notes" ? <NotesView examSlug={desk.planner.exam} notes={desk.notes} onAdd={desk.addNote} onDelete={desk.deleteNote} /> : null}
        </main>
      </div>

      <aside className="right-rail">
        <FocusPanel presetMinutes={presetMinutes} onPresetChange={setPresetMinutes} onComplete={desk.recordFocus} />
        <section className="rail-card privacy-card">
          <ShieldCheck size={18} />
          <div>
            <strong>Private by design</strong>
            <p>Planner, notes and progress stay local first. Account sync is optional, and there is no telemetry or screen capture.</p>
          </div>
        </section>
        <section className="rail-card assistant-card">
          <Sparkles size={18} />
          <div>
            <strong>Assistant shortcut</strong>
            <p>Press <kbd>⌘K</kbd> or <kbd>Ctrl K</kbd> anywhere to open your local study helper.</p>
          </div>
        </section>
      </aside>

      <ToolbarAssistant open={assistantOpen} messages={messages} onClose={closeAssistant} onSend={sendAssistantMessage} />
      <AccountPanel open={accountOpen} onClose={() => setAccountOpen(false)} sync={sync} />
    </div>
  );
}

function welcomeMessageArray() {
  return [welcomeMessage()];
}
