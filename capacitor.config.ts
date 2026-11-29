import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = process.env.CAPACITOR_SERVER_URL ?? "https://padhle-bhai-three.vercel.app";

const config: CapacitorConfig = {
  appId: "app.padhlebhai",
  appName: "PADHLE MITTAR",
  webDir: "public",
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://"),
  },
  android: {
    allowMixedContent: true,
    backgroundColor: "#0B0B0C",
  },
  ios: {
    contentInset: "always",
  },
};

export default config;
