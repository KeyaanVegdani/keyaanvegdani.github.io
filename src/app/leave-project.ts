import { LEAVE } from "./prompt-timing";

/**
 * Leaving a project page (desktop): the slide nearest the middle of the
 * window carries the move home. Its content blurs and fades out (for the
 * first slide, the video) as its background turns to the panel's, then the featured video panel, which is what morphs into the
 * landing page, takes that slide's exact place for a frame (--slide-k:
 * slides along), and the page goes home from there, the video fading back
 * in as the panel settles.
 *
 * State lives on the page root, where the slides (slide-track.tsx) and the
 * panel (featured-video.tsx) read it; SlideTrack clears it once the project
 * page has gone.
 */
export function leaveProject(go: () => void) {
  const root = document.documentElement;
  const slides = Number(root.dataset.slides ?? 0);
  if (!slides || root.dataset.leaving !== undefined) return go();

  const p = Number(root.style.getPropertyValue("--slide-p") || 0);
  const k = Math.round(p * (slides - 1)); // 0 = the panel itself
  root.dataset.leaving = String(k);

  window.setTimeout(() => {
    root.style.setProperty("--slide-k", String(k));
    // The slide the panel now covers goes, so only the panel morphs away.
    const slide = document.querySelector<HTMLElement>(`[data-slide="${k}"]`);
    if (slide) slide.style.visibility = "hidden";
    // Let the panel's jump render before the move home starts from it.
    requestAnimationFrame(() => requestAnimationFrame(go));
  }, LEAVE);
}
