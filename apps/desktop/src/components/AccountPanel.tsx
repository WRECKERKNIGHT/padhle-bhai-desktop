import type { FormEvent } from "react";
import { Cloud, LogOut, RefreshCw, ShieldCheck, X } from "lucide-react";
import type { DeskSyncController } from "../state/useDeskSync";

type AccountPanelProps = {
  open: boolean;
  onClose: () => void;
  sync: DeskSyncController;
};

export function AccountPanel({ open, onClose, sync }: AccountPanelProps) {
  if (!open) return null;

  const statusLabel = !sync.configured ? "Local only" : !sync.session ? "Not signed in" : sync.status;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void (sync.otpSent ? sync.verifyCode() : sync.sendCode());
  };

  return (
    <div className="assistant-layer" role="dialog" aria-modal="true" aria-label="Account and cloud save">
      <button type="button" className="assistant-backdrop" aria-label="Close account panel" onClick={onClose} />
      <section className="assistant-drawer">
        <header className="assistant-head">
          <div className="assistant-title">
            <span className="assistant-avatar"><Cloud size={18} /></span>
            <div>
              <p className="eyebrow">Account</p>
              <h2>Save to your desk</h2>
            </div>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close account panel">
            <X size={16} />
          </button>
        </header>

        <div className="privacy-strip">
          <ShieldCheck size={15} />
          <span>Email code sign-in. No passwords, no screen capture, no rank lists. Local desk stays if you sign out.</span>
        </div>

        {!sync.configured ? (
          <div className="account-body">
            <p className="account-copy">Cloud save is not configured in this build. Your planner, notes and progress stay in this app&apos;s local storage.</p>
          </div>
        ) : !sync.session ? (
          <form className="account-body" onSubmit={submit}>
            <p className="account-copy">Sign in once on this device. Your plan and progress then save to this account automatically.</p>
            <label className="field">
              <span>Email</span>
              <input
                value={sync.email}
                onChange={(event) => sync.setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                inputMode="email"
                disabled={sync.otpSent || sync.busy !== "idle"}
              />
            </label>
            {sync.otpSent ? (
              <label className="field">
                <span>6-digit code</span>
                <input
                  value={sync.code}
                  onChange={(event) => sync.setCode(event.target.value)}
                  placeholder="Code from email"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  disabled={sync.busy !== "idle"}
                />
              </label>
            ) : null}
            <button type="submit" className="primary-button" disabled={sync.busy !== "idle" || !sync.email.trim()}>
              {sync.busy === "sending" ? "Sending..." : sync.busy === "verifying" ? "Checking..." : sync.otpSent ? "Verify code" : "Send email code"}
            </button>
            {sync.authError ? <p className="account-error" role="alert">{sync.authError}</p> : null}
            {sync.message ? <p className="account-message">{sync.message}</p> : null}
          </form>
        ) : (
          <div className="account-body">
            <p className="account-email">{sync.session.user.email ?? "Signed in"}</p>
            <div className="account-row">
              <span className="status-dot" />
              <span>Cloud save · {statusLabel}</span>
            </div>
            <p className="account-copy">This desk saves automatically after each change. Signing out keeps everything on this device.</p>
            <div className="account-row">
              <button type="button" className="primary-button" onClick={() => void sync.syncNow()} disabled={sync.status === "saving"}>
                <RefreshCw size={15} /> Sync now
              </button>
              <button type="button" className="ghost-button" onClick={() => void sync.signOut()} disabled={sync.busy !== "idle"}>
                <LogOut size={15} /> Sign out
              </button>
            </div>
            {sync.message ? <p className="account-message">{sync.message}</p> : null}
          </div>
        )}
      </section>
    </div>
  );
}
