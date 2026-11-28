/** Local-date helpers (no time zones needed: everything is the owner's local day). */

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const out = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  out.setDate(out.getDate() + n);
  return out;
}

/** Monday of the week containing d. */
export function startOfWeek(d: Date): Date {
  const day = (d.getDay() + 6) % 7; // Mon=0 ... Sun=6
  return addDays(d, -day);
}

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/**
 * Suggested date for a concept's posting window: the soonest day (from today, inclusive) whose
 * name appears in the window, e.g. "Saturday 8:00-10:00 AM" or "Sat or Sun". Falls back to tomorrow.
 */
export function suggestedDate(postingWindow: string, today: Date = new Date()): string {
  const text = postingWindow.toLowerCase();
  // Several days can match ("Sat or Sun"): pick the soonest one, not the first in the week.
  const diffs = DAYS.flatMap((d, i) =>
    text.includes(d) || new RegExp(`\\b${d.slice(0, 3)}\\b`).test(text) ? [(i - today.getDay() + 7) % 7] : [],
  );
  if (diffs.length === 0) return toISODate(addDays(today, 1));
  return toISODate(addDays(today, Math.min(...diffs)));
}

const WEEKDAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/** Non-blocking checks for stale timing or product claims before a post is approved. */
export function scheduleWarnings(postingWindow: string, scheduledDate: string, caption: string): string[] {
  const warnings: string[] = [];
  const date = fromISODate(scheduledDate);
  if (!Number.isNaN(date.getTime())) {
    if (scheduledDate < toISODate(new Date())) {
      warnings.push("The selected date is in the past. Confirm this is intentional before saving.");
    }
    const window = postingWindow.toLowerCase();
    const windowDay = WEEKDAY_NAMES.findIndex((day) =>
      new RegExp(`\\b(?:${day}|${day.slice(0, 3)})\\b`, "i").test(window),
    );
    if (windowDay >= 0 && date.getDay() !== windowDay) {
      warnings.push(`The posting window names ${WEEKDAY_NAMES[windowDay]}, but the selected date is ${WEEKDAY_NAMES[date.getDay()]}.`);
    }
    const captionDay = WEEKDAY_NAMES.findIndex((day) =>
      new RegExp(`\\b(?:${day}|${day.slice(0, 3)})\\b`, "i").test(caption),
    );
    if (captionDay >= 0 && date.getDay() !== captionDay) {
      warnings.push(`The caption mentions ${WEEKDAY_NAMES[captionDay]}, but the selected date is ${WEEKDAY_NAMES[date.getDay()]}. Check the timing.`);
    }
  }

  if (/\b(today|tomorrow|this morning|tonight|this weekend|this (?:sunday|monday|tuesday|wednesday|thursday|friday|saturday))\b/i.test(caption)) {
    warnings.push("The caption uses time-sensitive wording. Check that it still matches the scheduled date.");
  }
  if (/\b(available|back|special|only|go fast|before (?:they|it's) gone|limited (?:batch|quantity))\b/i.test(caption)) {
    warnings.push("The caption makes a product availability claim. Confirm the item and quantity will be available then.");
  }
  if (/\b(?:gluten[- ]?free|dairy[- ]?free|nut[- ]?free|allergen[- ]?free|celiac)\b/i.test(caption)) {
    warnings.push("The caption makes an allergen-safety claim. Verify ingredients and cross-contact controls with the business before posting.");
  }
  return warnings;
}

export function formatDay(d: Date): string {
  const currentYear = new Date().getFullYear();
  return d.toLocaleDateString("en-CA", {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(d.getFullYear() === currentYear ? {} : { year: "numeric" }),
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-CA", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** "18 h", "2 d 4 h" between two ISO timestamps (never negative). */
export function elapsed(fromIso: string, toIso: string): string {
  const ms = Math.max(0, new Date(toIso).getTime() - new Date(fromIso).getTime());
  const hours = Math.round(ms / 3_600_000);
  if (hours < 24) return `${hours} h`;
  return `${Math.floor(hours / 24)} d ${hours % 24} h`;
}
