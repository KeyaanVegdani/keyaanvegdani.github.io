import type { ReactNode } from "react";
import { FeaturedVideo } from "./featured-video";
import { GuideLine } from "./guide-line";
import { LandingShell } from "./landing-shell";
import { NameLabel } from "./name-label";
import { ProjectList } from "./project-list";
import { links } from "./projects";
import { ThemeKey } from "./theme-key";
import { WorkTag } from "./work-tag";


/*
 * Layouts (breakpoints are defined in globals.css):
 * - mobile  (< tablet):  text on top, video panel stacked below. On narrow
 *   phones (< phone) the work list shifts left so it fits, and the name drops
 *   "Vegdani" to make room for it.
 * - tablet  (tablet..desktop):  panel on the left, everything else on the right.
 * - desktop (>= desktop):  name | panel | work list. The name drops "Vegdani"
 *   until `wide`, where there is room for all of it.
 *
 * From tablet up, every piece is positioned against <main>, using
 * --panel-x / --panel-w to describe where the gray panel sits.
 *
 * The site lives in the root layout, so these pieces stay mounted across
 * pages: on a project page (`project:` classes) they move into its layout
 * instead of being replaced. Page content (`children`) renders after them.
 *
 * Project pages (desktop) are a column of slides, centered on the line and
 * pinned to the viewport; scrolling the page moves them up one by one (and
 * shrinks them a little). The featured video panel is the
 * first slide (so it carries over from the landing page); the page adds
 * the rest (slide-track.tsx). Slides are --slide-w x --slide-h (Figma's
 * 1153x648 at 1512px, less 15%: 980x551, scaling with the window),
 * --slide-gap apart. The line and what sits on it (name, "Overview") stay
 * pinned too, on top of everything (z-40) including the slides (z-30).
 *
 * LandingShell renders <main>. It periodically switches the page into its
 * dark "Select a Project" colors (`dimmed:` classes are those colors), and
 * tracks the hovered project (`hovering:` classes). On desktop hover the panel
 * widens to the left via --panel-x / --panel-w / --video-w, stopping at 84px
 * so the "+" left of the name still fits beside it (31px margin + 22px label
 * + 31px gap). Its
 * right edge stays at 72.82%, where the work list starts.
 */
export function Site({ children }: { children: ReactNode }) {
  return (
    <LandingShell className="relative flex min-h-screen flex-col bg-white night:bg-night [--panel-top:0px] [--panel-inset:0px] night:[--panel-top:29px] night:[--panel-inset:66px] [--panel-w:min(66.74%,calc(100%-270px))] [--panel-x:0px] [--video-w:calc(100%-38px)] tablet:block tablet:h-screen tablet:min-h-0 tablet:overflow-hidden tablet:[--video-w:86%] desktop:[--panel-w:59.46%] desktop:[--panel-x:13.36%] desktop:[--video-w:86.87%] desktop:data-project-hover:[--panel-w:calc(72.82%-min(13.36%,84px))] desktop:data-project-hover:[--panel-x:min(13.36%,84px)] desktop:data-project-hover:[--video-w:91.33%] desktop:data-[page=project]:[--slide-w:min(64.82vw,calc((100vh-240px)*1.7793))] desktop:data-[page=project]:[--slide-h:calc(var(--slide-w)*0.562)] desktop:data-[page=project]:[--slide-gap:calc(var(--slide-w)*0.0416)] desktop:data-[page=project]:[--panel-x:calc(50%-var(--slide-w)/2)] desktop:data-[page=project]:[--panel-w:var(--slide-w)] desktop:data-[page=project]:[--video-w:88.9%] desktop:data-[page=project]:h-auto desktop:data-[page=project]:min-h-screen desktop:data-[page=project]:overflow-visible">
      <div className="relative h-[575px] shrink-0 overflow-hidden tablet:static tablet:h-auto tablet:overflow-visible">
        {/* "f" switches the night look on and off (for now) */}
        <ThemeKey />

        {/* Dashed guide line; moves to the hovered project's row */}
        <GuideLine />

        {/* Name; on desktop hover it follows the line and shortens */}
        <NameLabel />

        {/* Work list */}
        <div className="absolute top-[44px] left-[min(50%,calc(100%-206px))] z-20 flex w-fit flex-col gap-4 desktop:project:fixed tablet:top-[calc(50%-24px)] tablet:left-[calc(var(--panel-x)+var(--panel-w)+55px)] desktop:left-[calc(var(--panel-x)+var(--panel-w)+46px)] desktop:project:left-[calc(72.82%+46px)]">
          {/* Room for the "Wrk." tag, placed on its own (below) */}
          <div className="h-[17px]" />
          {/* Its rows drop out one by one when a project page opens (and
              come back a beat after leaving one). On a page it holds the
              spot it had (72.82% = the panel's right edge, hovered or not)
              rather than following the moved panel. */}
          <ProjectList />
        </div>

        {/* "Wrk." on the landing page; "Overview" on the line's right end on
            a project page (desktop), on top of the slides */}
        <WorkTag className="absolute top-[44px] left-[min(50%,calc(100%-206px))] z-20 project:z-40 desktop:project:fixed tablet:top-[calc(50%-24px)] tablet:left-[calc(var(--panel-x)+var(--panel-w)+55px)] desktop:left-[calc(var(--panel-x)+var(--panel-w)+46px)] desktop:project:left-[calc(100%-123px)]" />

        {/* Links */}
        <ul className="absolute top-[467px] desktop:project:fixed left-[calc(min(50%,calc(100%-206px))+22px)] z-20 flex flex-col gap-[2px] text-base/[1.06] font-medium text-faint transition-[color,opacity,filter] duration-(--dim) ease-out dimmed:text-chip night:text-haze night:dimmed:text-dusk project:pointer-events-none project:opacity-0 project:blur-[4px] tablet:top-auto tablet:bottom-[37px] tablet:left-[calc(var(--panel-x)+var(--panel-w)+77px)] desktop:left-[calc(var(--panel-x)+var(--panel-w)+68px)] desktop:project:left-[calc(72.82%+68px)]">
          {links.map((link) => (
            <li key={link}>{link}</li>
          ))}
        </ul>
      </div>

      {/* Featured video panel */}
      <FeaturedVideo className="relative z-10 flex min-h-[407px] flex-1 items-center justify-center tablet:absolute tablet:top-(--panel-top) tablet:h-[calc(100vh-var(--panel-inset))] night:tablet:rounded-[4px] tablet:left-(--panel-x) project:z-[45] tablet:min-h-0 tablet:w-(--panel-w)" />

      {children}
    </LandingShell>
  );
}
