import type { CSSProperties, ReactNode } from "react";
import { EASE_LEAD, EASE_SPRING, EASE_TRAIL } from "./prompt-timing";

type Point = [x: number, y: number];

/**
 * Moves its children along a curve rather than a straight line: x and y are
 * animated on two nested spans with different easings (globals.css,
 * @keyframes arc-*).
 *
 * - "out": from rest to `to`. y leads while x trails, so it lifts/drops
 *   first and curves off sideways.
 * - "in": from `from` to rest. x leads (landing with a small overshoot) while
 *   y trails, so it swings across and then curves down into place.
 *
 * `lead` overrides which axis goes first ("out" defaults to y, "in" to x).
 *
 * Nothing plays while `play` is false (e.g. before the first hover). With
 * `desktopOnly`, the motion only applies at the desktop breakpoint.
 */
export function Arc({
  play,
  dir,
  from = [0, 0],
  to = [0, 0],
  ms,
  delay = 0,
  lead,
  desktopOnly = false,
  className = "",
  children,
}: {
  play: boolean;
  dir: "out" | "in";
  from?: Point;
  to?: Point;
  ms: number;
  delay?: number;
  lead?: "x" | "y";
  desktopOnly?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [start, end] = dir === "out" ? [[0, 0], to] : [from, [0, 0]];
  // The leading axis gets the quick curve (springy when arriving); the other trails.
  const first = lead ?? (dir === "out" ? "y" : "x");
  const quick = dir === "out" ? EASE_LEAD : EASE_SPRING;
  const [easeX, easeY] = first === "x" ? [quick, EASE_TRAIL] : [EASE_TRAIL, quick];
  const motion = (axis: "x" | "y", ease: string) =>
    play ? `arc-${dir}-${axis} ${ms}ms ${ease} ${delay}ms both` : "none";
  const animate = desktopOnly ? "desktop:animate-(--arc)" : "animate-(--arc)";

  return (
    <span
      className={`inline-block ${animate} ${className}`}
      style={
        {
          "--arc": motion("x", easeX),
          "--x0": `${start[0]}px`,
          "--x1": `${end[0]}px`,
        } as CSSProperties
      }
    >
      <span
        className={`block ${animate}`}
        style={
          {
            "--arc": motion("y", easeY),
            "--y0": `${start[1]}px`,
            "--y1": `${end[1]}px`,
          } as CSSProperties
        }
      >
        {children}
      </span>
    </span>
  );
}
