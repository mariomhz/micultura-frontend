"use client";

import { useEffect, useRef } from "react";
import { cssField, WIND_FIELD } from "@/lib/palette";
import { createPainter } from "@/lib/wind";

const SEED = 2.2;
const MAX_WIDTH = 1100; // the field is soft, so fewer pixels look the same

/** The slowly moving colour field behind large openings. */
export default function Wind() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const paint = canvas && createPainter(canvas);
    if (!canvas || !paint) return;

    let time = 0;
    const resize = () => {
      const scale = Math.min(1, MAX_WIDTH / Math.max(1, canvas.clientWidth));
      canvas.width = Math.max(1, canvas.clientWidth * scale);
      canvas.height = Math.max(1, canvas.clientHeight * scale);
      paint(time, SEED, WIND_FIELD);
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);

    let visible = true;
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    views.observe(canvas);

    let frame = 0;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const tick = (now: number) => {
        time = now / 1000;
        if (visible) paint(time, SEED, WIND_FIELD);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="field" style={{ background: cssField(WIND_FIELD) }} aria-hidden />;
}
