import { LocalNotifications } from "@capacitor/local-notifications";
import { isNativeApp, isTauriDesktop } from "./platform";

export type NotificationPermission = "granted" | "denied" | "prompt" | "unsupported";

export type FunNotification = {
  id: number;
  title: string;
  body: string;
  hour: number;
  minute: number;
};

const DESKTOP_REMINDERS_KEY = "padhle:desktop-reminders";
let desktopReminderTimer: ReturnType<typeof setInterval> | null = null;
let desktopReminderLast = "";

export const funNotifications: FunNotification[] = [
  {
    id: 4101,
    title: "Aaj ke 3 wait kar rahe hain",
    body: "Pet ne chai chhod ke plan khol diya. Tu bhi aa jaa.",
    hour: 8,
    minute: 30,
  },
  {
    id: 4102,
    title: "Bhai, thoda dhyaan?",
    body: "Scroll karne ka time nahi, ek doubt solve kar ke dikha.",
    hour: 13,
    minute: 15,
  },
  {
    id: 4103,
    title: "Pet ne report card dekh liya",
    body: "Agar aaj ka plan adhoora hai to eye-roll ho raha hai.",
    hour: 18,
    minute: 45,
  },
  {
    id: 4104,
    title: "Kal ka bhai, aaj bolega",
    body: "10 minute ka plan bana le. Future thank karega.",
    hour: 22,
    minute: 0,
  },
];

async function tauriPermission(): Promise<NotificationPermission> {
  const { isPermissionGranted } = await import("@tauri-apps/plugin-notification");
  return (await isPermissionGranted()) ? "granted" : "prompt";
}

async function tauriRequestPermission(): Promise<NotificationPermission> {
  const { isPermissionGranted, requestPermission } = await import("@tauri-apps/plugin-notification");
  if (await isPermissionGranted()) return "granted";
  return (await requestPermission()) === "granted" ? "granted" : "denied";
}

async function tauriNotify(title: string, body: string) {
  const { isPermissionGranted, requestPermission, sendNotification } = await import(
    "@tauri-apps/plugin-notification"
  );
  let granted = await isPermissionGranted();
  if (!granted) granted = (await requestPermission()) === "granted";
  if (!granted) return false;
  await sendNotification({ title, body });
  return true;
}

function startDesktopReminders() {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem(DESKTOP_REMINDERS_KEY) !== "1") return;
  if (desktopReminderTimer) return;

  desktopReminderTimer = setInterval(() => {
    const now = new Date();
    const stamp = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}:${now.getHours()}:${now.getMinutes()}`;
    if (desktopReminderLast === stamp) return;
    const item = funNotifications.find(
      (notification) => notification.hour === now.getHours() && notification.minute === now.getMinutes(),
    );
    if (!item) return;
    desktopReminderLast = stamp;
    void tauriNotify(item.title, item.body);
  }, 30000);
}

export function ensureDesktopReminders() {
  startDesktopReminders();
}

export async function getNotificationPermission(): Promise<NotificationPermission> {
  if (isTauriDesktop()) return tauriPermission();
  if (!isNativeApp()) return "unsupported";
  const result = await LocalNotifications.checkPermissions();
  return result.display as NotificationPermission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (isTauriDesktop()) return tauriRequestPermission();
  if (!isNativeApp()) return "unsupported";
  const result = await LocalNotifications.requestPermissions();
  return result.display as NotificationPermission;
}

export async function scheduleFunNotifications() {
  if (isTauriDesktop()) {
    if (typeof window === "undefined") return false;
    window.localStorage.setItem(DESKTOP_REMINDERS_KEY, "1");
    startDesktopReminders();
    return true;
  }
  if (!isNativeApp()) return false;
  const permission = await getNotificationPermission();
  if (permission !== "granted") return false;

  await LocalNotifications.schedule({
    notifications: funNotifications.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      schedule: {
        on: { hour: item.hour, minute: item.minute },
        repeats: true,
        every: "day",
      },
    })),
  });
  return true;
}

export async function sendTestNotification() {
  if (isTauriDesktop()) {
    return tauriNotify("Pet test mode ON", "Dekha? Ab yehi energy roz study time par milegi.");
  }
  if (!isNativeApp()) return false;
  const permission = await getNotificationPermission();
  if (permission !== "granted") return false;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: 4201,
        title: "Pet test mode ON",
        body: "Dekha? Ab yehi energy roz 8:30 baje milegi.",
        schedule: { at: new Date(Date.now() + 1500) },
      },
    ],
  });
  return true;
}

export async function sendStudyWin(title: string, body: string) {
  if (isTauriDesktop()) return tauriNotify(title, body);
  if (!isNativeApp()) return false;
  const permission = await getNotificationPermission();
  if (permission !== "granted") return false;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: 4400 + (Date.now() % 5000),
        title,
        body,
        schedule: { at: new Date(Date.now() + 1200) },
      },
    ],
  });
  return true;
}

export async function sendScreenTimeNag(appLabel: string, minutes: number) {
  const body = `${appLabel} me ${minutes} minute gaye. Pet ne kal ke bhai ko message kar diya.`;
  if (isTauriDesktop()) return tauriNotify("Screen time police yahan hai", body);
  if (!isNativeApp()) return false;
  const permission = await getNotificationPermission();
  if (permission !== "granted") return false;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: 4300 + new Date().getDate(),
        title: "Screen time police yahan hai",
        body,
        schedule: { at: new Date(Date.now() + 1000) },
      },
    ],
  });
  return true;
}
