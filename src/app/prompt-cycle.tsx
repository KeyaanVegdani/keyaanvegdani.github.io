"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { DIM, EVERY, HOLD, PROMPT_WORDS, STAGGER, WORD } from "./prompt-timing";

type Phase = "playing" | "dimmed" | "prompt";

const wordsDone = WORD + STAGGER * (PROMPT_WORDS.length - 1);

/**
 * The landing page's <main>. Every EVERY ms it steps through the prompt
 * cycle and exposes the current step as data-phase, which the `dimmed:` and
 * `prompting:` variants (globals.css) key off:
 *   playing -> dimmed (page fades to its dark colors)
 *           -> prompt (words fade in, hold)
 *           -> dimmed (words fade out) -> playing (colors fade back)
 */
export function PromptCycle({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const [phase, setPhase] = useState<Phase>("playing");

  useEffect(() => {
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) =>
      timers.push(window.setTimeout(fn, ms));

    const promptIn = DIM - 200;
    const promptOut = promptIn + wordsDone + HOLD;
    const restore = promptOut + wordsDone;

    const interval = window.setInterval(() => {
      timers.length = 0;
      setPhase("dimmed");
      at(promptIn, () => setPhase("prompt"));
      at(promptOut, () => setPhase("dimmed"));
      at(restore, () => setPhase("playing"));
    }, EVERY);

    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <main
      data-phase={phase}
      className={className}
      style={{ "--dim": `${DIM}ms` } as CSSProperties}
    >
      {children}
    </main>
  );
}
