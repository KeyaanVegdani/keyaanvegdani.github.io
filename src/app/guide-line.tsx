"use client";

import { useLanding } from "./landing-shell";
import { GLIDE, GLIDE_EASE } from "./prompt-timing";

/**
 * Dashed guide line running behind the panel at the labels' height. While a
 * project is hovered it jumps straight to that project's row (no transition);
 * on release it glides back. On a project page it stays at its resting
 * height, pinned while the page scrolls, on top of the slides
 * (but under the first, the featured video panel). It breaks
 * around the name label (--name-l/--name-r, from name-label.tsx), stopping
 * short of the "+" and picking up again past the end of the name.
 */
export function GuideLine() {
  const { lineY } = useLanding();

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-[53px] h-px [mask-image:linear-gradient(to_right,#000_calc(var(--name-l,-99px)-6px),transparent_calc(var(--name-l,-99px)-6px),transparent_calc(var(--name-r,-99px)+6px),#000_calc(var(--name-r,-99px)+6px))] tablet:top-[calc(50%-15px)] desktop:project:fixed project:z-40"
      style={{
        top: lineY ?? undefined,
        transition: lineY === null ? `top ${GLIDE}ms ${GLIDE_EASE}` : "none",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/line-dashed.svg" alt="" className="absolute inset-0 size-full night:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/line-dashed-dim.svg"
        alt=""
        className="absolute inset-0 size-full opacity-0 transition-opacity duration-(--dim) ease-out dimmed:opacity-100 night:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/line-dashed-night.svg" alt="" className="absolute inset-0 hidden size-full night:block" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/line-dashed-night-dim.svg"
        alt=""
        className="absolute inset-0 hidden size-full night:block opacity-0 transition-opacity duration-(--dim) ease-out dimmed:opacity-100"
      />
    </div>
  );
}
