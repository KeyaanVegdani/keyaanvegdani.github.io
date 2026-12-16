"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { LEAVE, LEAVE_EASE } from "./prompt-timing";
import { setSlideAt } from "./slide-at";

// The column shrinks to this scale halfway through its slides, then grows
// back to full size by the last.
const MID_SCALE = 0.9;

/**
 * A project page's slides (desktop): a column of slides centered on the
 * line and pinned to the window. The page is as tall as the window plus
 * the distance the column travels, and scrolling it moves the column up,
 * one slide at a time into the middle, shrinking it a little toward the
 * middle slide and growing it back by the last.
 * The featured video panel (in the site shell) is the first slide;
 * `children` are the rest, each placed one slide-height-plus-gap further
 * down. Scroll progress is shared through --slide-p (0 to 1), --slide-y
 * (px moved) and --slide-s (scale) on the page root, so the panel and
 * these slides move and shrink as one column, around the window's center.
 * Each slide also gets --t, its own progress from 0 (the slide before it at
 * the line) to 1 (itself at the line), for effects as it comes in; the
 * panel's is min(1, --slide-at).
 *
 * Below desktop the slides just stack down the page.
 */
export function SlideTrack({ children }: { children: ReactNode[] }) {
  const track = useRef<HTMLDivElement>(null);
  const count = children.length;

  useEffect(() => {
    const root = document.documentElement;
    const el = track.current;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = track.current;
      if (!el) return;
      const travel = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / travel));
      root.style.setProperty("--slide-p", `${p}`);
      root.style.setProperty("--slide-y", `${p * travel}px`);
      const away = 1 - Math.abs(2 * p - 1); // 0 at either end, 1 halfway
      root.style.setProperty("--slide-s", `${1 - (1 - MID_SCALE) * away}`);
      // Where the column is, in slides: 0 with the panel at the line, 1 with
      // the next slide there, and so on.
      root.style.setProperty("--slide-at", `${p * count}`);
      // The slide at the line: the last one whose top edge has crossed it
      // (the line runs 15px above the window's middle).
      const line = window.innerHeight / 2 - 15;
      let at = 0;
      el.querySelectorAll<HTMLElement>("[data-slide]").forEach((slide, i) => {
        if (slide.getBoundingClientRect().top <= line) at = i + 1;
      });
      setSlideAt(at);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    root.dataset.slides = String(count + 1); // the panel is the first
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      // Done leaving (leave-project.ts): the video fades back in, and the
      // slide hidden for the move home is shown again. (Next keeps a left
      // page's elements for a quick return, so this same slide comes back.)
      el
        ?.querySelectorAll<HTMLElement>("[data-slide]")
        .forEach((slide) => slide.style.removeProperty("visibility"));
      setSlideAt(0);
      delete root.dataset.slides;
      delete root.dataset.leaving;
      root.style.removeProperty("--slide-k");
      root.style.removeProperty("--slide-p");
      root.style.removeProperty("--slide-y");
      root.style.removeProperty("--slide-s");
      root.style.removeProperty("--slide-at");
    };
  }, [count]);

  return (
    <div
      ref={track}
      className="relative flex flex-col gap-8 py-12 desktop:block desktop:h-[calc(100vh+(var(--slide-h)+var(--slide-gap))*var(--slides))] desktop:py-0"
      style={{ "--slides": children.length } as CSSProperties}
    >
      {children.map((slide, i) => (
        <div
          key={i}
          data-slide={i + 1}
          // Leaving (leave-project.ts), a slide's content blurs and fades out
          // while a slide in its own colors turns to the panel's look (gray,
          // or frosted glass at night), so the move home morphs from it.
          // Slide i+1 of the column (the panel is the first). The shrink is
          // around the window's center, which sits at this point of the slide.
          className="relative z-30 mx-auto aspect-[1153/648] w-[calc(100%-62px)] *:@container *:transition-[background-color,box-shadow] *:duration-(--leave) *:ease-out leaving:*:bg-panel! night:leaving:*:glass! *:*:transition-[opacity,filter] *:*:duration-(--leave) *:*:ease-(--leave-ease) leaving:*:*:opacity-0 leaving:*:*:blur-[8px] desktop:fixed desktop:top-[calc(50%-15px-var(--slide-h)/2+(var(--slide-h)+var(--slide-gap))*var(--i))] desktop:left-[calc(50%-var(--slide-w)/2)] desktop:w-(--slide-w) desktop:[translate:0_calc(var(--slide-y,0px)*-1)] desktop:[scale:var(--slide-s,1)] desktop:[transform-origin:50%_calc(var(--slide-h)/2-(var(--slide-h)+var(--slide-gap))*var(--i)+var(--slide-y,0px))]"
          style={{ "--i": i + 1, "--t": `clamp(0, var(--slide-at, 0) - ${i}, 1)`, "--leave": `${LEAVE}ms`, "--leave-ease": LEAVE_EASE } as CSSProperties}
        >
          {slide}
        </div>
      ))}
    </div>
  );
}
