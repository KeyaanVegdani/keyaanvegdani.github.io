import { FeaturedVideo } from "./featured-video";
import { PromptCycle } from "./prompt-cycle";
import { NUDGE, NUDGE_STAGGER } from "./prompt-timing";

const projects = [
  "Apple Paperless",
  "iPhone Duo",
  "iPhone 18 Pro",
  "Beats 360",
  "SparkJam",
  "Spotify x FC 26",
  "EA FC Birthday",
  "StormHacks",
];

const links = ["Writing", "Reel", "Say Hi"];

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
 * PromptCycle renders <main> and periodically switches the page into its
 * dark "Select a Project" colors; `dimmed:` classes below are those colors.
 */
export default function Home() {
  return (
    <PromptCycle className="relative flex min-h-screen flex-col bg-white [--panel-w:min(66.74%,calc(100%-270px))] [--panel-x:0px] tablet:block tablet:h-screen tablet:min-h-0 tablet:overflow-hidden desktop:[--panel-w:59.46%] desktop:[--panel-x:13.36%]">
      <div className="relative h-[575px] shrink-0 overflow-hidden tablet:static tablet:h-auto tablet:overflow-visible">
        {/* Dashed guide line, running behind the panel at the labels' height */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[53px] h-px tablet:top-[calc(50%-15px)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/line-dashed.svg" alt="" className="absolute inset-0 size-full" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/line-dashed-dim.svg"
            alt=""
            className="absolute inset-0 size-full opacity-0 transition-opacity duration-(--dim) ease-out dimmed:opacity-100"
          />
        </div>

        {/* Name */}
        <div className="absolute top-[44px] left-[30px] z-20 flex items-center gap-2 rounded-[6px] bg-white px-[2px] text-base/[1.06] font-semibold whitespace-nowrap text-faint transition-colors duration-(--dim) ease-out dimmed:text-chip tablet:left-[calc(var(--panel-w)+55px)] desktop:top-[calc(50%-24px)] desktop:left-[31px]">
          <span>+</span>
          <span>
            Keyaan
            <span className="max-phone:hidden desktop:max-wide:hidden"> Vegdani</span>
          </span>
        </div>

        {/* Work list */}
        <div className="absolute top-[44px] left-[min(50%,calc(100%-206px))] z-20 flex w-[280px] flex-col gap-4 tablet:top-[calc(50%-24px)] tablet:left-[calc(var(--panel-x)+var(--panel-w)+55px)] desktop:left-[calc(var(--panel-x)+var(--panel-w)+46px)]">
          <div className="flex w-fit items-center gap-[10px] rounded-[6px] bg-chip px-[2px]">
            <span className="size-[10px] rounded-[4px] bg-accent transition-colors duration-(--dim) ease-out dimmed:bg-faint" />
            <span className="text-base/[1.06] font-semibold text-ink transition-colors duration-(--dim) ease-out dimmed:text-faint">Wrk.</span>
          </div>
          <ul className="flex flex-col gap-2 pl-[22px] text-2xl/[1.06] font-medium text-muted transition-colors duration-(--dim) ease-out dimmed:text-ink">
            {projects.map((project, i) => (
              <li
                key={project}
                // A small indent push that runs down the list while the prompt shows
                className="motion-reduce:animate-none prompting:animate-[nudge_var(--nudge)_ease-in-out_both]"
                style={
                  {
                    "--nudge": `${NUDGE}ms`,
                    animationDelay: `${i * NUDGE_STAGGER}ms`,
                  } as React.CSSProperties
                }
              >
                {project}
              </li>
            ))}
          </ul>
        </div>

        {/* Links */}
        <ul className="absolute top-[467px] left-[calc(min(50%,calc(100%-206px))+22px)] z-20 flex flex-col gap-[2px] text-base/[1.06] font-medium text-faint transition-colors duration-(--dim) ease-out dimmed:text-chip tablet:top-auto tablet:bottom-[37px] tablet:left-[calc(var(--panel-x)+var(--panel-w)+77px)] desktop:left-[calc(var(--panel-x)+var(--panel-w)+68px)]">
          {links.map((link) => (
            <li key={link}>{link}</li>
          ))}
        </ul>
      </div>

      {/* Featured video panel */}
      <FeaturedVideo className="relative z-10 flex min-h-[407px] flex-1 items-center justify-center tablet:absolute tablet:inset-y-0 tablet:left-(--panel-x) tablet:min-h-0 tablet:w-(--panel-w)" />
    </PromptCycle>
  );
}
