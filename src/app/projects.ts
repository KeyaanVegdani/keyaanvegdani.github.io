// Landing page content.

export const DEFAULT_VIDEO = "/videos/f-stop-types.mp4";

// Placeholder previews until each project has its own video: alternate
// the white Duo clip (from the Figma hover frame) with the F-stop clip.
const WHITE_VIDEO = "/videos/duo-size.mp4";

export type Project = {
  name: string;
  video: string;
  slug?: string;
  /** On its page, the tag's label for each slide in turn (the video panel first). */
  slides?: string[];
};

// Each project's preview video, shown in the panel while it's hovered.
// Projects with a slug have a page at /work/<slug>.
export const projects: Project[] = [
  { name: "Apple Paperless", video: WHITE_VIDEO },
  {
    name: "iPhone Duo",
    video: "/videos/duo-prev.mp4",
    slug: "iphone-duo",
    // "Spotlight" holds across the video slides.
    slides: ["Preview", "Context", "Spotlight", "Spotlight", "Spotlight", "Spotlight"],
  },
  { name: "iPhone 18 Pro", video: WHITE_VIDEO },
  { name: "Beats 360", video: DEFAULT_VIDEO },
  { name: "SparkJam", video: WHITE_VIDEO },
  { name: "Spotify x FC 26", video: DEFAULT_VIDEO },
  { name: "EA FC Birthday", video: WHITE_VIDEO },
  { name: "StormHacks", video: DEFAULT_VIDEO },
];

export const links = ["Writing", "Reel", "Say Hi"];

/** The project whose page is at this path, if any. */
export const projectAt = (path: string) =>
  projects.find((p) => p.slug && path === `/work/${p.slug}`) ?? null;
