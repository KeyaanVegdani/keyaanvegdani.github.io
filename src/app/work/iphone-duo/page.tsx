import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { LIST_DROP } from "../../prompt-timing";
import { LazyVideo } from "../../lazy-video";
import { SlideTrack } from "../../slide-track";

export const metadata: Metadata = {
  title: "iPhone Duo · Keyaan Vegdani",
};

// Waits for the page layout to take over (the `project:` variant), then
// rises in with the panel as it moves into place, once the work list has
// dropped out.
const ENTER = "opacity-0 project:animate-(--enter)";
const enter = (i: number) =>
  ({
    "--enter": `content-in 550ms cubic-bezier(0.33, 1, 0.68, 1) ${LIST_DROP + 120 + i * 70}ms both`,
  }) as CSSProperties;

/**
 * iPhone Duo project page (Figma 439-16882): a column of slides that
 * scrolls up. The first slide is the featured video panel from the site
 * shell; this page adds the rest.
 *
 * Slide contents are laid out in Figma's px on a 1153px-wide slide,
 * converted to cqw (1px = 100/1153 cqw) so they scale with the slide. The
 * intro's text box is a touch wider than Figma's, as Inter runs wider than
 * SF Pro: wide enough to keep Figma's line breaks (no lone "iPhone Duo."
 * on the last line).
 */
export default function IphoneDuo() {
  return (
    <article className="relative">
      <h1 className="sr-only">iPhone Duo Product Ops Spotlight, Oct. 2026</h1>
      <SlideTrack>
        {[
          // Slide 2: intro (Figma 444-17061)
          <div
            key="intro"
            className={`${ENTER} relative size-full overflow-hidden rounded-[4px] bg-panel`}
            style={enter(0)}
          >
            <p className="absolute top-[3.73cqw] left-[3.99cqw] w-[32.4cqw] text-[2.08cqw]/[1.06] font-medium text-muted">
              As a design intern on the product Operations team at Apple, this past
              fall, I had the chance to work on a motion and video centred spotlight
              for the incredible work the team put into behind the{" "}
              <a
                href="https://www.apple.com/iphone-duo/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#8e8e8e] underline decoration-faint underline-offset-[0.2em] transition-colors duration-200 ease-out hover:text-ink hover:decoration-[#8e8e8e]"
              >
                iPhone Duo
              </a>
              .
            </p>
            {/* Two outlines of the phone's back, one cropped off the top. They
                start a little closer together than in Figma (3cqw each) and
                spread apart as the slide comes up to the line, ending 4cqw
                further apart: the lower one down and a little right, the
                upper one up. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/work/iphone-duo/phone-outline.svg"
              alt=""
              className="absolute top-[18.65cqw] left-[54.12cqw] w-[48.83cqw] max-w-none desktop:[translate:calc(-1cqw+2cqw*var(--t))_calc(-3cqw+7cqw*var(--t))]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/work/iphone-duo/phone-outline.svg"
              alt=""
              className="absolute top-[-59.32cqw] left-[40.68cqw] w-[48.83cqw] max-w-none desktop:[translate:calc(1cqw-2cqw*var(--t))_calc(3cqw-7cqw*var(--t))]"
            />
          </div>,
          // Slides 3 on: the Duo on film, one video each, laid out like Figma
          // 444-17049. Each video grows into place as its slide comes up to
          // the line.
          ...[
            ["film", "/videos/duo-size.mp4"],
            ["touch-id", "/videos/duo-touch-id.mp4"],
            ["diagonal", "/videos/duo-diagonal.mp4"],
            ["irl", "/videos/duo-irl.mp4"],
          ].map(([key, src], i) => (
            <div
              key={key}
              className={`${ENTER} relative size-full overflow-hidden rounded-[4px] bg-panel night:glass`}
              style={enter(1 + i)}
            >
              <LazyVideo
                src={src}
                aria-hidden
                className="absolute top-[3.47cqw] left-[6.33cqw] aspect-[1008/567] w-[87.42cqw] rounded-[4px] bg-white object-cover desktop:[scale:calc(0.8+0.2*var(--t))]"
              />
            </div>
          )),
        ]}
      </SlideTrack>
    </article>
  );
}
