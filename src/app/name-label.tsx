"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanding } from "./landing-shell";
import { leaveProject } from "./leave-project";
import { Arc } from "./motion";
import {
  ABOVE_LINE,
  EASE_TRAIL,
  GLIDE,
  GLIDE_EASE,
  NAME_HIDE,
  NAME_IN,
  REVEAL,
} from "./prompt-timing";

const ICON_GAP = 8; // between the "+" and "Keyaan"

/**
 * "+ Keyaan Vegdani". On desktop, while a project is hovered, it jumps with
 * the guide line to that project's row (no transition) and shortens to
 * just "+" (see --panel-x in site.tsx for the panel's room).
 *
 * Each word moves inside its own clipped box (Figma: "Hide/Show Animation
 * Ref."): on hover "Vegdani" arcs out up and to the left, then "Keyaan" slides
 * left and drops out the bottom, each box closing behind it. On release the
 * label glides back with the line; once the panel has resized back, "Keyaan"
 * rises back in and "Vegdani" swings in from the top right, together.
 *
 * On a project page it becomes "× iPhone Duo" (the project) and links home:
 * the "+" turns a quarter of the way round into an "×", "Keyaan" curves up
 * and out, and once the panel has slid over, the "×" turns in place while the
 * project's name slides up into its place.
 */
export function NameLabel() {
  const { lineY, nameShort, page } = useLanding();
  const router = useRouter();
  const hovered = lineY !== null;
  // "Keyaan" is out while a project is hovered (it drops out the bottom)
  // and on a project page (it curves up and out, the project name rising
  // into its place).
  const keyaanOut = nameShort;
  const [upward, setUpward] = useState(page !== null);
  if (page && !upward) setUpward(true);
  if (!page && keyaanOut && upward) setUpward(false);

  // Keep the project's name while it animates out after leaving its page.
  const [crumb, setCrumb] = useState(page?.name ?? "");
  if (page && page.name !== crumb) setCrumb(page.name);

  // Animate only after the first change, not on page load (a project page
  // loaded directly starts out short).
  const [touched, setTouched] = useState(false);
  const [was, setWas] = useState({ nameShort, page });
  if (nameShort !== was.nameShort || page !== was.page) {
    setWas({ nameShort, page });
    setTouched(true);
  }

  // The guide line breaks around the label (guide-line.tsx) rather than
  // running under it: its left and right edges, kept current every frame as
  // the label moves and resizes.
  const labelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    let last = "";
    const track = () => {
      const el = labelRef.current;
      if (el) {
        const { left, right } = el.getBoundingClientRect();
        const now = `${left}|${right}`;
        if (now !== last) {
          last = now;
          root.style.setProperty("--name-l", `${left}px`);
          root.style.setProperty("--name-r", `${right}px`);
        }
      }
      frame = requestAnimationFrame(track);
    };
    track();
    return () => {
      cancelAnimationFrame(frame);
      root.style.removeProperty("--name-l");
      root.style.removeProperty("--name-r");
    };
  }, []);

  // "Keyaan" leaves a beat after "Vegdani". On release both wait for the
  // panel to finish resizing back, then come in together.
  const keyaanDelay = keyaanOut ? NAME_HIDE * 0.4 : 0;
  const move = `${GLIDE}ms ${GLIDE_EASE}`;
  const home = () => leaveProject(() => router.push("/"));
  // Fetched ahead, so the move home starts as soon as the slide has faded.
  useEffect(() => {
    if (page) router.prefetch("/");
  }, [page, router]);

  return (
    <div
      ref={labelRef}
      role={page ? "link" : undefined}
      tabIndex={page ? 0 : undefined}
      aria-label={page ? "Back to home" : undefined}
      onClick={page ? home : undefined}
      onKeyDown={page ? (e) => e.key === "Enter" && home() : undefined}
      style={
        {
          "--name-y": hovered ? `${lineY - ABOVE_LINE}px` : undefined,
          transition: hovered
            ? "color var(--dim) ease-out"
            : `color var(--dim) ease-out, top ${move}`,
        } as CSSProperties
      }
      className="absolute top-[44px] left-[30px] z-20 project:z-40 flex items-center rounded-[6px] px-[2px] text-base/[1.06] font-semibold whitespace-nowrap text-faint dimmed:text-chip night:text-mist night:dimmed:text-dusk tablet:left-[calc(var(--panel-w)+55px)] desktop:top-[calc(50%-24px)] desktop:left-[31px] desktop:hovering:top-(--name-y)! desktop:project:fixed project:cursor-pointer"
    >
      {/* "+", turning into an "×" on a project page */}
      <svg
        aria-hidden
        viewBox="0 0 10 10"
        className="size-[10px] shrink-0"
        style={{
          marginRight: ICON_GAP,
          rotate: page ? "45deg" : "0deg",
          // opening a page, waits for the panel to slide over first
          transition: `rotate ${move} ${page ? NAME_IN : 0}ms`,
        }}
      >
        <path d="M0 5 H10 M5 0 V10" fill="none" stroke="currentColor" strokeWidth={1.75} />
      </svg>
      <span>
        {/* Desktop only: on hover "Keyaan" slides left, then drops out the
            bottom of the label; on a project page it curves up and out the
            top (clipped only top/bottom, so it moves rather than wipes). Its
            box closes once it's gone and opens before it returns. */}
        <span
          data-gone={keyaanOut}
          // Loaded already short (a project page opened directly), it never
          // animated away, so it would sit under the project's name.
          className={`inline-grid grid-cols-[1fr] align-bottom [clip-path:inset(0_-100px)] desktop:data-[gone=true]:grid-cols-[0fr] ${keyaanOut && !touched ? "desktop:invisible" : ""}`}
          style={{
            transition: page
              ? `grid-template-columns ${REVEAL}ms ${EASE_TRAIL}`
              : keyaanOut
                ? `grid-template-columns ${NAME_HIDE * 0.6}ms ${EASE_TRAIL} ${keyaanDelay + NAME_HIDE * 0.6}ms`
                : `grid-template-columns 150ms ${EASE_TRAIL}`,
          }}
        >
          <span className="min-w-0">
            <Arc
              play={touched}
              dir={keyaanOut ? "out" : "in"}
              lead={upward || !keyaanOut ? "y" : "x"}
              to={upward ? [-10, -20] : [-16, 20]}
              from={upward ? [-10, -20] : [-16, 20]}
              ms={keyaanOut ? NAME_HIDE : REVEAL}
              delay={keyaanDelay}
              desktopOnly
            >
              Keyaan
            </Arc>
          </span>
        </span>
        {/* Clipped box: closes while short, reopens quickly on show */}
        <span
          data-short={nameShort}
          className="inline-grid grid-cols-[1fr] align-bottom max-phone:hidden desktop:max-wide:hidden desktop:data-[short=true]:grid-cols-[0fr]"
          style={{
            transition: `grid-template-columns ${nameShort ? NAME_HIDE : 150}ms ${EASE_TRAIL}`,
          }}
        >
          <span className="min-w-0 overflow-hidden">
            {/* Desktop only: the name doesn't change on smaller layouts */}
            <Arc
              play={touched}
              dir={nameShort ? "out" : "in"}
              to={[-28, -20]}
              from={[52, -20]}
              ms={nameShort ? NAME_HIDE : REVEAL}
              desktopOnly
            >
              {" "}Vegdani
            </Arc>
          </span>
        </span>
        {/* Project page: the project's name, rising into "Keyaan"'s place */}
        <span
          data-open={page !== null}
          // Desktop only, like the rest of the label's motion: elsewhere the
          // slide that hides it doesn't run, so it would sit after the name.
          className="hidden grid-cols-[0fr] align-bottom [clip-path:inset(0_-100px)] desktop:inline-grid data-[open=true]:grid-cols-[1fr]"
          style={{
            transition: page
              ? `grid-template-columns ${REVEAL}ms ${EASE_TRAIL} ${NAME_IN}ms`
              : `grid-template-columns 150ms ${EASE_TRAIL}`,
          }}
        >
          <span className="min-w-0">
            <Arc
              play={touched}
              dir={page ? "in" : "out"}
              lead="y"
              from={[10, 20]}
              to={[10, 20]}
              ms={page ? REVEAL : NAME_HIDE}
              delay={page ? NAME_IN + 60 : 0}
              desktopOnly
            >
              <span className="block">
                {crumb}
              </span>
            </Arc>
          </span>
        </span>
      </span>
    </div>
  );
}
