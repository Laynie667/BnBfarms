/* WHAT'S IN THIS FILE (ui/fmt.ts)
   Times in words, for the window. Every time the Deed keeps is the server's.
*/
import { now } from "../clock";
import { DAY } from "../config";

export function when(t: number): string {
  if (!t) return "?";
  try { return new Date(t).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); } catch (e) { return new Date(t).toISOString().slice(0, 16).replace("T", " "); }
}
export function inDays(t: number): string {
  if (!t) return "?";
  const d = Math.ceil((t - now()) / DAY);
  return d <= 0 ? "today" : d === 1 ? "tomorrow" : "in " + d + " days";
}
export function ago(t: number): string {
  if (!t) return "never";
  const m = Math.floor((now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  const h = Math.floor(m / 60);
  if (h < 24) return h + " hour" + (h === 1 ? "" : "s") + " ago";
  const d = Math.floor(h / 24);
  return d + " day" + (d === 1 ? "" : "s") + " ago";
}
