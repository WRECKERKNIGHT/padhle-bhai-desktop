import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";

type FocusPanelProps = {
  presetMinutes: number;
  onPresetChange: (minutes: number) => void;
  onComplete: (minutes: number) => void;
};

const formatClock = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
};

export function FocusPanel({ presetMinutes, onPresetChange, onComplete }: FocusPanelProps) {
  const [remainingSec, setRemainingSec] = useState(presetMinutes * 60);
  const [running, setRunning] = useState(false);
  const endAtRef = useRef<number | null>(null);

  useEffect(() => {
    setRemainingSec(presetMinutes * 60);
    setRunning(false);
    endAtRef.current = null;
  }, [presetMinutes]);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      if (endAtRef.current === null) return;
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemainingSec(left);
      if (left === 0) {
        endAtRef.current = null;
        setRunning(false);
        onComplete(presetMinutes);
      }
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [onComplete, presetMinutes, running]);

  const start = () => {
    if (remainingSec === 0) setRemainingSec(presetMinutes * 60);
    endAtRef.current = Date.now() + (remainingSec === 0 ? presetMinutes * 60 : remainingSec) * 1000;
    setRunning(true);
  };

  const pause = () => {
    if (endAtRef.current !== null) {
      setRemainingSec(Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000)));
    }
    endAtRef.current = null;
    setRunning(false);
  };

  const reset = () => {
    endAtRef.current = null;
    setRunning(false);
    setRemainingSec(presetMinutes * 60);
  };

  const total = presetMinutes * 60;
  const progress = total ? ((total - remainingSec) / total) * 100 : 0;

  return (
    <section className="focus-panel" aria-label="Focus timer">
      <div className="focus-head">
        <span className="focus-icon"><Timer size={16} /></span>
        <div>
          <p className="eyebrow">Focus block</p>
          <strong>{running ? "Running" : remainingSec === 0 ? "Complete" : "Ready"}</strong>
        </div>
      </div>
      <div className="focus-clock" aria-live="polite">{formatClock(remainingSec)}</div>
      <div className="focus-track"><span style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} /></div>
      <div className="focus-presets">
        {[25, 50].map((minutes) => (
          <button
            type="button"
            key={minutes}
            className={minutes === presetMinutes ? "preset-active" : ""}
            onClick={() => onPresetChange(minutes)}
            aria-pressed={minutes === presetMinutes}
          >
            {minutes}m
          </button>
        ))}
        <button type="button" onClick={reset} aria-label="Reset focus timer"><RotateCcw size={14} /></button>
      </div>
      <button type="button" className="focus-action" onClick={running ? pause : start}>
        {running ? <Pause size={16} /> : <Play size={16} />}
        {running ? "Pause" : remainingSec === 0 ? "Start again" : "Start focus"}
      </button>
      <p className="focus-foot">On-device timer · no screen or keystroke capture</p>
    </section>
  );
}
