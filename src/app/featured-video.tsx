import { PROMPT_WORDS, STAGGER, WORD } from "./prompt-timing";

/**
 * Featured video panel for the landing page. The video loops on its own; the
 * dim/blur and the "Select a Project" prompt are driven by PromptCycle via
 * the `dimmed:` and `prompting:` variants.
 */
export function FeaturedVideo({ className = "" }: { className?: string }) {
  return (
    <section
      className={`${className} bg-panel transition-colors duration-(--dim) ease-out dimmed:bg-ink`}
    >
      <video
        src="/videos/f-stop-types.mp4"
        autoPlay
        muted
        loop
        playsInline
        className="aspect-[781/440] w-[calc(100%-38px)] rounded-[4px] object-cover transition-[opacity,filter,scale] duration-(--dim) ease-out tablet:w-[86%] desktop:w-[86.87%] dimmed:scale-[0.9104] dimmed:opacity-30 dimmed:blur-[6px]"
      />

      {/* Prompt: centered on the panel, on the label line from tablet up */}
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-base/[1.06] font-semibold whitespace-nowrap text-white tablet:top-[calc(50%-24px)] tablet:translate-y-0"
      >
        {PROMPT_WORDS.map((word, i) => (
          <span
            key={i}
            className="inline-block translate-y-[0.6em] opacity-0 blur-[6px] transition-[opacity,filter,translate] ease-out motion-reduce:translate-y-0 motion-reduce:blur-none prompting:translate-y-0 prompting:opacity-100 prompting:blur-[0px]"
            style={{ transitionDuration: `${WORD}ms`, transitionDelay: `${i * STAGGER}ms` }}
          >
            {word}
            {i < PROMPT_WORDS.length - 1 && " "}
          </span>
        ))}
      </p>
    </section>
  );
}
