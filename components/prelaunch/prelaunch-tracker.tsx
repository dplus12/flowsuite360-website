"use client";

import { useEffect } from "react";

export type TrackedEvent = "visit" | "demo_opened" | "questionnaire_started" | "questionnaire_completed" | "pre_registration_completed";

function getSessionId() {
  const key = "fs360-prelaunch-session";
  let value = window.localStorage.getItem(key);
  if (!value) {
    value = crypto.randomUUID();
    window.localStorage.setItem(key, value);
  }
  return value;
}

export function sourceFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const source = (params.get("utm_source") || params.get("source") || "direct").toLowerCase();
  if (source.includes("facebook")) return "facebook";
  if (source.includes("messenger")) return "messenger";
  if (source.includes("whatsapp")) return "whatsapp";
  if (source.includes("affil")) return "affilie";
  return source === "direct" ? "direct" : "autre";
}

export async function trackPrelaunchEvent(productSlug: string, event: TrackedEvent) {
  try {
    const marker = `fs360-event-${productSlug}-${event}`;
    if (window.sessionStorage.getItem(marker)) return;
    window.sessionStorage.setItem(marker, "1");
    await fetch("/api/prelaunch/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({ productSlug, event, sessionId: getSessionId(), source: sourceFromLocation() })
    });
  } catch {
    // Analytics is deliberately non-blocking.
  }
}

export function PrelaunchTracker({ productSlug, event = "visit" }: { productSlug: string; event?: TrackedEvent }) {
  useEffect(() => {
    void trackPrelaunchEvent(productSlug, event);
  }, [event, productSlug]);
  return null;
}
