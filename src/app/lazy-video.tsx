"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";

/**
 * A muted, looping background video that loads lazily: nothing is fetched
 * until it is near the viewport, and it pauses while scrolled out of view.
 * Use it for every video on the site instead of a bare <video>.
 */
export function LazyVideo({
  src,
  ...props
}: Omit<ComponentProps<"video">, "autoPlay" | "preload"> & { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Start loading a little before it scrolls in.
    const load = new IntersectionObserver(
      ([e]) => e.isIntersecting && setNear(true),
      { rootMargin: "200px" },
    );
    const view = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    load.observe(el);
    view.observe(el);
    return () => {
      load.disconnect();
      view.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !near) return;
    if (visible) el.play().catch(() => {}); // autoplay can be refused; stay paused
    else el.pause();
  }, [near, visible, src]);

  return (
    <video
      ref={ref}
      src={near ? src : undefined}
      preload="none"
      muted
      loop
      playsInline
      {...props}
    />
  );
}
