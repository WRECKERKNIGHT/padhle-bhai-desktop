"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BellRing, Check, Send, Smartphone, Sparkles } from "lucide-react";
import { PermissionDialog } from "@/components/mobile/permission-dialog";
import { nativePlatform } from "@/lib/native/platform";
import { useMounted } from "@/lib/use-mounted";
import {
  ensureDesktopReminders,
  funNotifications,
  getNotificationPermission,
  requestNotificationPermission,
  scheduleFunNotifications,
  sendTestNotification,
  type NotificationPermission,
} from "@/lib/native/notifications";
import { cn } from "@/lib/utils";

export default function NotificationsPage() {
  const mounted = useMounted();
  const platform = mounted ? nativePlatform() : "web";
  const native = platform !== "web";
  const deviceLabel = platform === "desktop" ? "Mac app" : platform === "android" ? "Android app" : "Native app";
  const [permission, setPermission] = useState<NotificationPermission>("unsupported");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void getNotificationPermission().then(setPermission);
    ensureDesktopReminders();
  }, []);

  async function enable() {
    setBusy(true);
    setMessage("");
    const result = await requestNotificationPermission();
    setPermission(result);
    setDialogOpen(false);
    if (result === "granted") {
      const scheduled = await scheduleFunNotifications();
      setMessage(scheduled ? "Daily notifications scheduled. Pet is on duty." : "Permission granted, scheduling failed. Try once more.");
    } else {
      setMessage("Permission denied. App settings me jaakar notifications allow kar do.");
    }
    setBusy(false);
  }

  async function test() {
    setBusy(true);
    const sent = await sendTestNotification();
    setMessage(sent ? "Test notification bhej diya. Check notification shade." : "Pehle notification permission allow karo.");
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">{native ? deviceLabel : "Native desk"}</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Notifications with thoda attitude.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper/50">
            Daily reminders, pet digs aur screen-time warnings. Sab local notifications hain — koi push server, spam ya
            tracking nahi.
          </p>
        </div>
        <BellRing className="h-10 w-10 text-lime/70" />
      </div>

      <section className="ink-card mt-6 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">Notification access</p>
            <p className="mt-1 text-xs leading-relaxed text-paper/45">
              {native
                ? `${deviceLabel} me local notifications available hain.`
                : "Ye feature desktop aur Android apps me kaam karta hai."}
            </p>
          </div>
          <span
            className={cn(
              "rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider",
              permission === "granted"
                ? "border-lime/40 bg-lime/10 text-lime"
                : "border-line text-paper/40",
            )}
          >
            {permission}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {permission === "granted" ? (
            <>
              <button
                type="button"
                onClick={() => void test()}
                disabled={busy}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-ink transition hover:bg-lime/90 disabled:opacity-60"
              >
                <Send className="h-4 w-4" /> Send test
              </button>
              <Link
                href="/app/screen-time"
                className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm text-paper/60 transition hover:border-paper/40 hover:text-paper"
              >
                Screen time setup
              </Link>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setDialogOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-ink transition hover:bg-lime/90"
            >
              <Smartphone className="h-4 w-4" /> Enable notifications
            </button>
          )}
        </div>
        {message ? <p className="mt-3 text-xs text-paper/55">{message}</p> : null}
      </section>

      <section className="mt-8">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-lime" />
          <h2 className="display text-2xl">Daily lineup</h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {funNotifications.map((item) => (
            <article key={item.id} className="ink-card p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="mono-label text-lime">
                  {String(item.hour).padStart(2, "0")}:{String(item.minute).padStart(2, "0")}
                </p>
                <Check className="h-4 w-4 text-paper/25" />
              </div>
              <h3 className="mt-2 text-sm font-semibold">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-paper/45">{item.body}</p>
            </article>
          ))}
        </div>
        <div className="ink-card mt-3 flex items-start gap-3 p-4">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
          <p className="text-xs leading-relaxed text-paper/45">
            <span className="font-semibold text-paper/70">Wins bhi bolte hain.</span> Focus finish, lecture lock
            clear ya sticker unlock hote hi ek short local ping aayega. Koi streak threat nahi.
          </p>
        </div>
      </section>

      <PermissionDialog
        open={dialogOpen}
        title="Allow study notifications?"
        body="Notification permission ke bina pet chup reh jayega. Ye sirf local reminders ke liye hai."
        bullets={[
          "Daily study reminders chalenge.",
          "Screen time zyada hone par pet ek dig bolega.",
          "Desktop menu se bhi test reminder bhej sakte ho.",
          "Koi push server ya background tracking nahi hai.",
        ]}
        confirmLabel="Allow notifications"
        busy={busy}
        onConfirm={() => void enable()}
        onClose={() => setDialogOpen(false)}
      />
    </div>
  );
}
