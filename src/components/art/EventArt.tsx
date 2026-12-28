"use client";

import { useEffect, useRef } from "react";
import { cssField, paletteOf } from "@/lib/palette";
import { drawStill } from "@/lib/wind";

interface Props {
  id: number;
  category?: string;
  width?: number;
  height?: number;
}

/** Artwork generated from the event itself: same event, same picture. */
export default function EventArt({ id, category, width = 400, height = 500 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { field } = paletteOf(category);

  useEffect(() => {
    if (ref.current) drawStill(ref.current, ((id * 0.618) % 9) + 1, field);
  }, [id, field, width, height]);

  return (
    <canvas ref={ref} width={width} height={height} className="field" style={{ background: cssField(field) }} aria-hidden />
  );
}
