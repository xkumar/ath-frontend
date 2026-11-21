"use client";

import { useEffect, useState } from "react";

export type Day = { day: string; open: boolean; from: string; to: string };

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const t12 = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
const mins = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** The day of the week and minutes since midnight in Kathmandu right now (the office hours are in Nepal time). */
function nepalNow() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kathmandu", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: get("weekday"), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

function useNow() {
  const [now, setNow] = useState<ReturnType<typeof nepalNow> | null>(null);
  useEffect(() => {
    const tick = () => setNow(nepalNow());
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function status(hours: Day[], now: NonNullable<ReturnType<typeof nepalNow>>) {
  const today = hours.find((h) => h.day === now.day);
  if (today?.open && now.minutes >= mins(today.from) && now.minutes < mins(today.to)) return { open: true, text: `We are open now. Today until ${t12(today.to)} Nepal time.` };
  const start = DAYS.indexOf(now.day);
  for (let i = 0; i < 8; i++) {
    const d = hours.find((h) => h.day === DAYS[(start + i) % 7]);
    if (!d?.open) continue;
    if (i === 0 && now.minutes >= mins(d.from)) continue; // today's hours are over
    return { open: false, text: `The office is closed right now. We open ${i === 0 ? "today" : i === 1 ? "tomorrow" : d.day} at ${t12(d.from)} Nepal time.` };
  }
  return { open: false, text: "The office is closed right now." };
}

/** The pill under the page title: open now, or when the office opens next. Before the page loads it shows the plain summary line. */
export function OfficeStatus({ hours, summary }: { hours: Day[]; summary: string | null }) {
  const now = useNow();
  const s = now ? status(hours, now) : null;
  if (!hours.some((h) => h.open) && !summary) return null;
  return (
    <div className={`ct2-status${s?.open ? " open" : ""}`} role="status">
      <i aria-hidden="true" />
      <span>{s ? s.text : `Office hours: ${summary}`}</span>
    </div>
  );
}
