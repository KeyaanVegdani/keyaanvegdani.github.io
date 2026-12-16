// Timing for the "Select a Project" prompt cycle (ms).
// The prompt plays every EVERY ms; ending a hover or coming back to the
// landing page restarts that wait. Only the very first load is quicker.
export const EVERY = 12500;
export const FIRST = 5000; // wait before the first prompt on first load
export const DIM = 700; // page colors + video blur/fade
export const WORD = 600; // each word's blur/fade/slide
export const STAGGER = 120; // gap between words starting
export const HOLD = 2600; // how long the full prompt stays up
export const NUDGE = 800; // each project's indent push (see @keyframes nudge)
export const NUDGE_STAGGER = 80; // gap between projects, top to bottom

// Project hover (ms). Hover wins over the prompt: hovering during the prompt
// cuts it short using the FAST durations below.
export const FAST = 150; // prompt colors/words when a hover interrupts them
export const FILL = 80; // hovered project's fill + text color
// Labels on the line (name, tag) sit this far above it (467 vs 476 in Figma).
export const ABOVE_LINE = 9;
export const GLIDE = 500; // panel resize on hover
export const GLIDE_EASE = "cubic-bezier(.38,.02,.39,1.06)";
export const REVEAL = 400; // "Vegdani" dropping back in after release
export const NAME_HIDE = 250; // "Vegdani" slipping out on hover
export const TAG_HIDE = 300; // Wrk. tag collapsing on hover
export const TAG_SHOW = 450; // Wrk. tag opening back up on release
// Easings for the name / Wrk. tag motion. Each move runs x and y on
// different curves (one leading, one trailing) so the path arcs.
export const EASE_LEAD = "cubic-bezier(0.33, 1, 0.68, 1)"; // quick start, soft settle
export const EASE_TRAIL = "cubic-bezier(0.65, 0, 0.35, 1)"; // slow, rush, slow
export const EASE_SPRING = "cubic-bezier(0.3, 1.3, 0.5, 1)"; // lands with a small overshoot
export const EASE_SINK = "cubic-bezier(0.5, 0, 0.75, 0)"; // speeds up as it leaves
export const EASE_POP = "cubic-bezier(0.34, 1.56, 0.64, 1)"; // bouncy overshoot
export const PAGE = 650; // landing <-> project page move (panel, line, name)
// Opening a project page, the work list's rows drop out one by one (each
// ROW_DROP ms, ROW_STAGGER ms after the one above); the panel then moves to
// the page's center and the page's content comes in with it.
export const ROW_DROP = 200;
export const ROW_STAGGER = 30;
// Leaving a project page, the middle slide's content blurs and fades out
// over this long before the move home (leave-project.ts).
export const LEAVE = 300;
export const LEAVE_EASE = "cubic-bezier(0.33, 1, 0.68, 1)";
export const LIST_DROP = ROW_DROP + ROW_STAGGER * 6; // ~ the last row's gone
// ...and once the panel has (all but) slid into place, the name label turns
// its "+" into an "×" and brings in the project's name.
export const PANEL_IN = LIST_DROP + PAGE * 0.8;
// Opening a page, the name label's "×" turns and the project's name opens
// once the panel has finished its move.
export const NAME_IN = LIST_DROP + PAGE;
export const SWAP = 450; // video swap: old blurs out, then new blurs in (no overlap)

export const PROMPT_WORDS = "Select a Project".split(" ");
