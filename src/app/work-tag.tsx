"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useLanding } from "./landing-shell";
import { Arc } from "./motion";
import { projects } from "./projects";
import { useSlideAt } from "./slide-at";
import {
  ABOVE_LINE,
  EASE_LEAD,
  EASE_POP,
  EASE_SINK,
  EASE_TRAIL,
  GLIDE,
  GLIDE_EASE,
  PAGE,
  TAG_HIDE,
  TAG_SHOW,
} from "./prompt-timing";

const SQUARE = 17; // the pill's narrowest width (its height)
const CHROME = 2 + 10 + 10 + 2; // padding + dot + gap + padding
// Every word the tag can show: its own, the fallback on a project page,
// and each project's slide labels.
const WORDS = [
  ...new Set(["Wrk.", "Overview", ...projects.flatMap((p) => p.slides ?? [])]),
];
// The dot's outline on a project page: a 10px rounded square drawn on its
// stroke's center line (1px in), starting at the top middle, clockwise.
const RING =
  "M5 1H6A3 3 0 0 1 9 4V6A3 3 0 0 1 6 9H4A3 3 0 0 1 1 6V4A3 3 0 0 1 4 1Z";
type Word = string;

/**
 * The tag that heads the work list as "Wrk." and, on a project page, moves
 * to the right end of the line as "Overview". It's one pill throughout: on
 * the move the word swaps ("Wrk." arcs out the bottom right, "Overview"
 * arcs in from the right), and the dot swaps the same way for an outline
 * that fills in with the accent as the slides scroll. There the word names the slide at
 * the line (projects.ts), sliding up to the next as each slide reaches it.
 *
 * While a project is hovered on the landing page it hides, as in Figma's
 * "Hide/Show animation ref.": the pill narrows toward a square and scales
 * away while the dot arcs out the top left and the word out the bottom
 * right. Showing reverses it: the pill pops back in and widens, the word
 * arcs in from the right, then the dot from the left.
 *
 * Opening a project from a hover, "Overview" appears straight at its spot on
 * the line's right end, at the hovered row, and rides back up with the line.
 */
export function WorkTag({ className = "" }: { className?: string }) {
  const { hovered, atPage, lineY, page } = useLanding();
  // On a project page, the label of the slide at the line (or "Overview").
  const at = useSlideAt();
  const labels = page?.slides;
  const word: Word = atPage ? (labels?.[Math.min(at, labels.length - 1)] ?? "Overview") : "Wrk.";
  const hidden = !atPage && hovered !== null;

  // Animate only after the first change, not on page load.
  const [touched, setTouched] = useState(false);
  const [was, setWas] = useState({ hidden, word, atPage, at });
  // How the word last changed: across with the tag's move, or up (down when
  // scrolling back) as a new slide reaches the line.
  const [swap, setSwap] = useState<"side" | "up" | "down">("side");
  // Where the line last was while a project was hovered.
  const [lastLine, setLastLine] = useState<number | null>(null);
  if (lineY !== null && lineY !== lastLine) setLastLine(lineY);
  // Opening a page from a hover: start on the line, at the hovered row.
  const [ride, setRide] = useState<number | null>(null);

  if (hidden !== was.hidden || word !== was.word) {
    setWas({ hidden, word, atPage, at });
    setSwap(atPage && was.atPage && word !== was.word ? (at > was.at ? "up" : "down") : "side");
    setTouched(true);
    if (atPage && was.hidden && lastLine !== null) setRide(lastLine - ABOVE_LINE);
    setLastLine(null);
  }

  // Placed on the line for a frame, then glide up with it.
  useLayoutEffect(() => {
    if (ride === null) return;
    const id = requestAnimationFrame(() => setRide(null));
    return () => cancelAnimationFrame(id);
  }, [ride]);

  // The pill's open width follows the word it shows.
  const refs = useRef<Partial<Record<Word, HTMLSpanElement | null>>>({});
  const [widths, setWidths] = useState<Partial<Record<Word, number>>>({});
  useLayoutEffect(() => {
    const measure = () =>
      setWidths(Object.fromEntries(WORDS.map((w) => [w, refs.current[w]?.offsetWidth ?? 0])));
    measure();
    const ro = new ResizeObserver(measure);
    WORDS.forEach((w) => {
      const el = refs.current[w];
      if (el) ro.observe(el);
    });
    return () => ro.disconnect();
  }, []);
  const wordW = widths[word];
  const openWidth = wordW ? CHROME + wordW : undefined;

  const ms = hidden ? TAG_HIDE : TAG_SHOW;

  return (
    <div
      aria-label={hidden ? undefined : word}
      aria-hidden={hidden}
      className={`h-[17px] origin-left overflow-hidden rounded-[6px] bg-chip night:glass ${className}`}
      style={{
        width: hidden ? SQUARE : openWidth,
        top: ride ?? undefined,
        scale: hidden ? "0" : "1",
        transition: [
          hidden
            ? // narrow toward a square, scaling away as it gets there
              `width ${TAG_HIDE}ms ${EASE_TRAIL}, scale ${TAG_HIDE * 0.6}ms ${EASE_SINK} ${TAG_HIDE * 0.45}ms`
            : // pop back in, then widen (or re-fit to a new word)
              `scale ${TAG_SHOW * 0.45}ms ${EASE_POP}, width ${TAG_SHOW * 0.85}ms ${EASE_LEAD} ${TAG_SHOW * 0.15}ms`,
          ride !== null
            ? "left 0s, top 0s"
            : atPage
              ? // riding the line up from the hovered row (or already there)
                `left ${PAGE}ms ${EASE_TRAIL}, top ${GLIDE}ms ${GLIDE_EASE}`
              : // back to the list: across, then up, so the path curves
                `left ${PAGE}ms ${EASE_TRAIL}, top ${PAGE}ms ${GLIDE_EASE}`,
        ].join(", "),
      }}
    >
      <span className="flex w-max items-center gap-[10px] px-[2px]">
        <Arc
          play={touched}
          dir={hidden ? "out" : "in"}
          to={[-24, -28]}
          from={[-10, 0]}
          ms={ms}
          delay={hidden ? 0 : TAG_SHOW * 0.3}
        >
          {/* The square on the landing page, the outline on a project page.
              Moving between them, the one leaving slides out the bottom right
              and the other slides in from the left, like the words. */}
          <span className="grid size-[10px]">
            <Arc
              play={touched}
              dir={atPage ? "out" : "in"}
              to={[4, 27]}
              from={[-14, 0]}
              ms={ms}
              delay={atPage ? 0 : 60}
              className={`col-start-1 row-start-1 ${!touched && atPage ? "invisible" : ""}`}
            >
              <span className="block size-[10px] rounded-[4px] bg-accent transition-colors duration-(--dim) ease-out dimmed:bg-faint night:bg-lime night:dimmed:bg-dusk" />
            </Arc>
            <Arc
              play={touched}
              dir={atPage ? "in" : "out"}
              to={[4, 27]}
              from={[-14, 0]}
              ms={ms}
              delay={atPage ? 60 : 0}
              className={`col-start-1 row-start-1 ${!touched && !atPage ? "invisible" : ""}`}
            >
              {/* A faint outline (Figma 443-16979) that fills in with the accent
                  clockwise from the top as the slides scroll from the first
                  to the last (--slide-p). */}
              <svg aria-hidden viewBox="0 0 10 10" className="block size-[10px] fill-none" strokeWidth={2}>
                <path d={RING} className="stroke-faint night:stroke-white/20" />
                <path
                  d={RING}
                  pathLength={1}
                  className="stroke-accent night:stroke-lime [stroke-dasharray:1] [stroke-dashoffset:calc(1-var(--slide-p,0))]"
                />
              </svg>
            </Arc>
          </span>
        </Arc>
        {/* Both words share one spot; only the current one is in place */}
        <span className="grid">
          {WORDS.map((w) => {
            const shown = !hidden && w === word;
            return (
              <Arc
                key={w}
                play={touched}
                dir={shown ? "in" : "out"}
                to={swap === "side" ? [4, 27] : [0, swap === "up" ? -20 : 20]}
                from={swap === "side" ? [24, 0] : [0, swap === "up" ? 20 : -20]}
                lead={swap === "side" ? undefined : "y"}
                ms={ms}
                className={`col-start-1 row-start-1 ${!touched && !shown ? "invisible" : ""}`}
              >
                <span
                  ref={(el) => {
                    refs.current[w] = el;
                  }}
                  className="block w-max text-base/[1.06] font-semibold text-ink transition-colors duration-(--dim) ease-out dimmed:text-faint night:text-white night:dimmed:text-dusk"
                >
                  {w}
                </span>
              </Arc>
            );
          })}
        </span>
      </span>
    </div>
  );
}
