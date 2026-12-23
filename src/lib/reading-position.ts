// Each visit has its own slot, even if two history entries point at the same case.
export function visitSlot() {
  const key = window.navigation?.currentEntry?.key ?? history.state?.readingKey ?? crypto.randomUUID();
  if (!window.navigation?.currentEntry && !history.state?.readingKey) {
    history.replaceState({ ...history.state, readingKey: key }, "");
  }
  return "tarek:position:" + location.pathname + ":" + key;
}

type Position = { top: number; open?: number[]; seconds?: number; grid?: boolean; phase?: number; focus?: string };
const positions = new Map<string, Position>();
export function readPosition(key: string): Position | undefined {
  if (positions.has(key)) return positions.get(key);
  try { return JSON.parse(sessionStorage.getItem(key) || "null") ?? undefined; }
  catch { return undefined; }
}
export function remember(key: string, position: Position) {
  positions.set(key, position);
  try { sessionStorage.setItem(key, JSON.stringify(position)); } catch { /* In-memory history still works. */ }
}

export function rememberReading(scroller: HTMLElement, film?: HTMLVideoElement | null) {
  const key = visitSlot();
  const saved = readPosition(key);
  const details = [...scroller.querySelectorAll("details")];
  saved?.open?.forEach(i => { if (details[i]) details[i].open = true; });
  scroller.scrollTop = saved?.top ?? 0;
  if (film) {
    const seconds = saved?.seconds ?? 0;
    if (Math.abs(film.currentTime - seconds) > .05) film.currentTime = seconds;
  }
  const save = () => remember(key, {
    top: scroller.scrollTop,
    open: details.flatMap((row, i) => row.open ? [i] : []),
    seconds: film?.currentTime,
  });
  window.addEventListener("pagehide", save);
  return () => { save(); window.removeEventListener("pagehide", save); };
}
