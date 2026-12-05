"use client";

import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { completeAuthFromUrl, hasAuthLinkParams } from "@/lib/auth-link";

const authErrorKey = "padhle:auth-error";

export function DeepLinkHandler() {
  const router = useRouter();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let active = true;

    async function handle(url: string | null | undefined) {
      if (!active || !url || !hasAuthLinkParams(url)) return;
      const result = await completeAuthFromUrl(url);
      if (!active) return;

      if (result.ok) {
        router.replace("/start");
        return;
      }

      window.sessionStorage.setItem(authErrorKey, result.error);
      router.replace("/login");
    }

    const listener = App.addListener("appUrlOpen", ({ url }) => {
      void handle(url);
    });

    void App.getLaunchUrl()
      .then((launch) => handle(launch?.url))
      .catch(() => undefined);

    return () => {
      active = false;
      void listener.then((handle) => handle.remove());
    };
  }, [router]);

  return null;
}
