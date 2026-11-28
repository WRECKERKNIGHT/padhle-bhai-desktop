import { LocalNotifications } from "@capacitor/local-notifications";
import { isNativeApp } from "./platform";

export type NotificationPermission = "granted" | "denied" | "prompt" | "unsupported";

export type FunNotification = {
  id: number;
  title: string;
  body: string;
  hour: number;
  minute: number;
};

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

export async function getNotificationPermission(): Promise<NotificationPermission> {
  if (!isNativeApp()) return "unsupported";
  const result = await LocalNotifications.checkPermissions();
  return result.display as NotificationPermission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isNativeApp()) return "unsupported";
  const result = await LocalNotifications.requestPermissions();
  return result.display as NotificationPermission;
}

export async function scheduleFunNotifications() {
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

export async function sendScreenTimeNag(appLabel: string, minutes: number) {
  if (!isNativeApp()) return false;
  const permission = await getNotificationPermission();
  if (permission !== "granted") return false;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: 4300 + new Date().getDate(),
        title: "Screen time police yahan hai",
        body: `${appLabel} me ${minutes} minute gaye. Pet ne kal ke bhai ko message kar diya.`,
        schedule: { at: new Date(Date.now() + 1000) },
      },
    ],
  });
  return true;
}
