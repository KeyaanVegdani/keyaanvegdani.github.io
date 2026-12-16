"use client";

import { useState } from "react";
import { useLanding } from "./landing-shell";
import { LazyVideo } from "./lazy-video";
import { DEFAULT_VIDEO, projects } from "./projects";
import { GLIDE, GLIDE_EASE, LEAVE, LEAVE_EASE, LIST_DROP, PAGE, PROMPT_WORDS, SWAP } from "./prompt-timing";

type Layer = { id: number; src: string };

const videoFor = (project: string | null) =>
  projects.find((p) => p.name === project)?.video ?? DEFAULT_VIDEO;

/**
 * Featured video panel. Shows the hovered project's video (the default when
 * nothing is hovered); switching blur-fades the new video in over the old
 * one. The dim/blur and the "Select a Project" prompt are driven by
 * LandingShell via the `dimmed:` and `prompting:` variants.
 *
 * The panel's position/size and the video's width come from --panel-x,
 * --panel-w and --video-w on <main>, which change on hover (desktop).
 *
 * On a project page it shows that project's video, and on desktop the panel
 * moves from full height into the first slide (once the work list has
 * dropped out), centered on the line, with the video riding near its top
 * (clipped at the bottom): 103/1153 of the slide's width down, as in
 * Figma, at any size. Scrolling the page then moves it up with the page's
 * other slides (--slide-y, --slide-s; see slide-track.tsx). Opening the
 * page from a hover keeps the same video playing throughout.
 */
export function FeaturedVideo({ className = "" }: { className?: string }) {
  const { hovered, page } = useLanding();
  const showing = hovered ?? page?.name ?? null;

  // A new layer per change of project, even if the src is the same. Older
  // layers fade out and are dropped when their animation ends.
  const [shownFor, setShownFor] = useState(showing);
  const [layers, setLayers] = useState<Layer[]>([{ id: 0, src: videoFor(showing) }]);
  if (showing !== shownFor) {
    setShownFor(showing);
    setLayers((ls) => [
      ...ls.slice(-2),
      { id: ls[ls.length - 1].id + 1, src: videoFor(showing) },
    ]);
  }

  const glide = `${GLIDE}ms ${GLIDE_EASE}`;
  // Opening a page, the panel waits for the work list to drop out, then
  // moves into the page; going back it moves straight away.
  const wait = page ? LIST_DROP : 0;
  const move = `${PAGE}ms ${GLIDE_EASE} ${wait}ms`;
  const across = page ? move : glide;

  return (
    <section
      className={`${className} overflow-hidden bg-panel dimmed:bg-ink night:glass desktop:project:fixed desktop:project:top-[calc(50%-15px-var(--slide-h)/2)] desktop:project:h-(--slide-h) desktop:project:[translate:0_calc(var(--slide-k,0)*(var(--slide-h)+var(--slide-gap))-var(--slide-y,0px))] desktop:project:[scale:var(--slide-s,1)] desktop:project:[transform-origin:50%_calc(var(--slide-h)/2+var(--slide-y,0px)-var(--slide-k,0)*(var(--slide-h)+var(--slide-gap)))] desktop:project:rounded-[4px]`}
      style={{
        // On a page its sideways scroll and zoom follow the scroll directly;
        // leaving, they ease back with the rest of the move.
        transition: `background-color var(--dim) ease-out, box-shadow var(--dim) ease-out, left ${across}, width ${across}, top ${move}, height ${move}, border-radius ${move}${page ? "" : `, translate ${move}, scale ${move}`}`,
      }}
    >
      {/* Project page: as the slides scroll, the video rises from near the
          panel's top to its center and shrinks a little (to 90%), following
          the scroll directly. (The rise is scaled with it, as the shrink
          also shrinks the inner offset it's undoing.) */}
      <div
        className="w-(--video-w) shrink-0 desktop:project:[translate:0_calc(var(--slide-w)*-0.0581*min(1,var(--slide-at,0))*(1-0.097*min(1,var(--slide-at,0))))] desktop:project:[scale:calc(1-0.097*min(1,var(--slide-at,0)))]"
        style={{
          transition: `width ${across}${page ? "" : `, translate ${move}, scale ${move}`}`,
        }}
      >
      <div
        className="relative aspect-[781/440] w-full overflow-hidden rounded-[4px] leaving:opacity-0 leaving:blur-[8px] dimmed:scale-[0.9104] dimmed:opacity-30 dimmed:blur-[6px] desktop:project:translate-y-[calc(var(--slide-w)*0.0581)]"
        style={{
          // Leaving a page, it blurs and fades out like the slides' content;
          // back on the landing page it fades in.
          transition: page
            ? `opacity ${LEAVE}ms ${LEAVE_EASE}, filter ${LEAVE}ms ${LEAVE_EASE}, scale var(--dim) ease-out, translate ${move}`
            : `opacity var(--dim) ease-out, filter var(--dim) ease-out, scale var(--dim) ease-out, translate ${move}`,
        }}
      >
        {layers.map((layer, i) => {
          const current = i === layers.length - 1;
          return (
            <LazyVideo
              key={layer.id}
              src={layer.src}
              className="absolute inset-0 size-full object-cover"
              style={
                current && layer.id === 0
                  ? undefined // first video: no fade on page load
                  : {
                      animation: `${current ? "video-in" : "video-out"} ${SWAP}ms ease-out both`,
                    }
              }
              onAnimationEnd={() => {
                if (!current) setLayers((ls) => ls.filter((l) => l.id !== layer.id));
              }}
            />
          );
        })}
      </div>
      </div>

      {/* Prompt: centered on the panel, on the label line from tablet up */}
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-base/[1.06] font-semibold whitespace-nowrap text-white tablet:top-[calc(50%-24px)] tablet:translate-y-0"
      >
        {PROMPT_WORDS.map((word, i) => (
          <span
            key={i}
            className="inline-block translate-y-[0.6em] opacity-0 blur-[6px] transition-[opacity,filter,translate] duration-(--word) ease-out motion-reduce:translate-y-0 motion-reduce:blur-none prompting:translate-y-0 prompting:opacity-100 prompting:blur-[0px]"
            style={{ transitionDelay: `calc(var(--stagger) * ${i})` }}
          >
            {word}
            {i < PROMPT_WORDS.length - 1 && " "}
          </span>
        ))}
      </p>
    </section>
  );
}
