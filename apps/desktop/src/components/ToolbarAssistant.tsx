import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send, ShieldCheck, Sparkles, X } from "lucide-react";
import { quickCommands } from "../lib/assistant";
import type { AssistantMessage } from "../lib/types";

type ToolbarAssistantProps = {
  open: boolean;
  messages: AssistantMessage[];
  onClose: () => void;
  onSend: (text: string) => void;
};

const formatTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export function ToolbarAssistant({ open, messages, onClose, onSend }: ToolbarAssistantProps) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, open]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    onSend(text);
    setInput("");
  };

  if (!open) return null;

  return (
    <div className="assistant-layer">
      <div className="assistant-backdrop" onClick={onClose} />
      <aside className="assistant-drawer" role="dialog" aria-modal="true" aria-labelledby="assistant-title">
        <header className="assistant-head">
          <div className="assistant-title">
            <span className="assistant-avatar"><Sparkles size={18} /></span>
            <div>
              <p className="eyebrow">Toolbar assistant</p>
              <h2 id="assistant-title">Local study helper</h2>
            </div>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close assistant"><X size={18} /></button>
        </header>

        <div className="privacy-strip">
          <ShieldCheck size={15} />
          <span>On-device only. Uses your typed text and saved plan. No screen or keystroke capture.</span>
        </div>

        <div className="message-list">
          {messages.map((message) => (
            <article className={`message message-${message.role}`} key={message.id}>
              <div className="message-meta">
                <span>{message.role === "assistant" ? "Assistant" : "You"}</span>
                <time>{formatTime(message.at)}</time>
              </div>
              <p>{message.text}</p>
            </article>
          ))}
          <div ref={endRef} />
        </div>

        <div className="quick-commands">
          {quickCommands.map((command) => (
            <button type="button" key={command} className="quick-chip" onClick={() => onSend(command)}>{command}</button>
          ))}
        </div>

        <form className="assistant-input" onSubmit={submit}>
          <input
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about your plan, focus, notes..."
            aria-label="Assistant message"
          />
          <button type="submit" className="send-button" aria-label="Send message" disabled={!input.trim()}><Send size={17} /></button>
        </form>
      </aside>
    </div>
  );
}
