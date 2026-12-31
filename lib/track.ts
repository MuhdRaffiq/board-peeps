export const EVENT_TYPES = [
  "game_view",
  "request_open",
  "preview_start",
  "preview_finish",
  "preview_to_game",
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

/** Fire-and-forget counter. `once` skips repeats within one browser tab. */
export function track(type: EventType, once?: string) {
  try {
    if (once) {
      const key = `bp:${type}:${once}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    }
    navigator.sendBeacon("/api/events", JSON.stringify({ type }));
  } catch {
    // Counting must never get in the visitor's way.
  }
}
