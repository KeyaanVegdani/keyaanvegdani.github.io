import { useSyncExternalStore } from "react";

/**
 * Which slide of a project page has reached the line: 0 for the first (the
 * featured video panel), 1 once the next slide's top edge crosses the line,
 * and so on. Set by SlideTrack as the page scrolls; read by the tag, which
 * shows that slide's label (projects.ts).
 */
let at = 0;
const listeners = new Set<() => void>();

export function setSlideAt(i: number) {
  if (i === at) return;
  at = i;
  listeners.forEach((l) => l());
}

export function useSlideAt() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => at,
    () => 0,
  );
}
