"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  DIM,
  EVERY,
  FIRST,
  FAST,
  GLIDE,
  HOLD,
  PROMPT_WORDS,
  STAGGER,
  WORD,
} from "./prompt-timing";
import { projectAt, type Project } from "./projects";

type Phase = "playing" | "dimmed" | "prompt";

type Hover = { project: string; lineY: number };

type Landing = {
  /** The project whose page is open (by URL), or null on the landing page. */
  page: Project | null;
  /** True while a project page's layout is showing (same as `page !== null`). */
  atPage: boolean;
  /** The project under the pointer, if any. */
  hovered: string | null;
  /** Where the guide line should sit while a project is hovered (px from top of <main>). */
  lineY: number | null;
  /**
   * True from the moment a project is hovered until the panel has finished
   * resizing back after release (GLIDE ms): the name stays "+ Keyaan" for
   * that long, then "Vegdani" slides back in.
   */
  nameShort: boolean;
  hoverProject: (project: string, row: HTMLElement) => void;
  leaveProjects: () => void;
};

const LandingContext = createContext<Landing | null>(null);

export function useLanding() {
  const ctx = useContext(LandingContext);
  if (!ctx) throw new Error("useLanding must be used inside LandingShell");
  return ctx;
}

const wordsDone = WORD + STAGGER * (PROMPT_WORDS.length - 1);

/**
 * The landing page's <main>. Holds two pieces of state the page reacts to:
 *
 * - The "Select a Project" prompt cycle, exposed as data-phase for the
 *   `dimmed:` and `prompting:` variants (globals.css). Every EVERY ms, the
 *   wait restarting on coming back to the landing page or ending a hover
 *   (FIRST ms before the very first one on first load):
 *     playing -> dimmed (page fades to its dark colors)
 *             -> prompt (words fade in, hold)
 *             -> playing (words fade out while the colors fade back)
 *
 * - The hovered project, exposed as data-project-hover for the `hovering:`
 *   variant and through useLanding(). Hover wins: the prompt never starts
 *   while a project is hovered, and hovering mid-prompt cuts it short quickly.
 */
export function LandingShell({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const mainRef = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);
  const hoveredRef = useRef<string | null>(null);
  const [phase, setPhase] = useState<Phase>("playing");
  const [hover, setHover] = useState<Hover | null>(null);
  const [settling, setSettling] = useState(false);
  const settleTimer = useRef<number | undefined>(undefined);
  const nextPrompt = useRef<number | undefined>(undefined);
  const schedule = useRef<(ms: number) => void>(() => {});

  // The open project page, if any. The landing pieces stay mounted across
  // pages (this shell lives in the root layout), so they can move straight
  // from the hovered state into the project page's layout.
  const page = projectAt(usePathname());
  const onPage = useRef(page !== null);
  useLayoutEffect(() => {
    onPage.current = page !== null;
    if (page) hoveredRef.current = null;
  }, [page]);

  // Opening a page ends the hover (and any prompt) without the usual
  // release sequence: the page layout takes over from the hovered one.
  const [openedFrom, setOpenedFrom] = useState(page);
  if (page !== openedFrom) {
    setOpenedFrom(page);
    if (page) {
      setHover(null);
      setSettling(false);
      setPhase("playing");
    }
  }

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    const at = (ms: number, fn: () => void) =>
      timers.current.push(window.setTimeout(fn, ms));

    const promptIn = DIM - 200;
    const promptOut = promptIn + wordsDone + HOLD;

    // The prompt plays every EVERY ms; a hover release restarts the wait.
    schedule.current = (ms) => {
      clearTimeout(nextPrompt.current);
      nextPrompt.current = window.setTimeout(() => {
        schedule.current(EVERY);
        if (hoveredRef.current || onPage.current) return; // never interrupt a hover
        clearTimers();
        setPhase("dimmed");
        at(promptIn, () => setPhase("prompt"));
        at(promptOut, () => setPhase("playing"));
      }, ms);
    };

    return () => {
      clearTimeout(nextPrompt.current);
      clearTimers();
    };
  }, []);

  // A short wait before the first prompt on first load, a full one on
  // coming back from a project page; none on project pages.
  const firstLoad = useRef(true);
  // (Marked used only on leaving, so a re-run of this effect on load, as in
  // dev's strict mode, keeps the short wait.)
  useEffect(() => {
    if (page) {
      clearTimeout(nextPrompt.current);
      firstLoad.current = false;
    } else schedule.current(firstLoad.current ? FIRST : EVERY);
  }, [page]);

  const hoverProject = useCallback((project: string, row: HTMLElement) => {
    const main = mainRef.current;
    if (!main || onPage.current) return;
    hoveredRef.current = project;
    clearTimers();
    clearTimeout(settleTimer.current);
    setSettling(false);
    setPhase("playing");

    const r = row.getBoundingClientRect();
    const m = main.getBoundingClientRect();
    setHover({ project, lineY: Math.round(r.top - m.top + r.height / 2) });
  }, []);

  const leaveProjects = useCallback(() => {
    hoveredRef.current = null;
    if (onPage.current) return; // the list is hidden on project pages
    setHover(null);
    schedule.current(EVERY); // full wait again before the next prompt
    // Let the panel resize back before the name lengthens again.
    setSettling(true);
    clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => setSettling(false), GLIDE);
  }, []);

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  // While hovering, any prompt transition still running finishes fast.
  const fast = hover !== null;

  return (
    <LandingContext.Provider
      value={{
        page,
        atPage: page !== null,
        hovered: hover?.project ?? null,
        lineY: hover?.lineY ?? null,
        nameShort: hover !== null || settling || page !== null,
        hoverProject,
        leaveProjects,
      }}
    >
      <main
        ref={mainRef}
        data-phase={phase}
        data-page={page ? "project" : "landing"}
        data-project-hover={hover?.project}
        className={className}
        style={
          {
            "--dim": `${fast ? FAST : DIM}ms`,
            "--word": `${fast ? FAST : WORD}ms`,
            "--stagger": `${fast ? 0 : STAGGER}ms`,
          } as CSSProperties
        }
      >
        {children}
      </main>
    </LandingContext.Provider>
  );
}
