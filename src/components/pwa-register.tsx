"use client";

import { useEffect } from "react";
import { withBasePath } from "@/lib/asset-path";

export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV === "development") return;

    navigator.serviceWorker.register(withBasePath("/sw.js")).catch(() => {
      // Service worker registration failed silently in unsupported contexts
    });
  }, []);

  return null;
}
