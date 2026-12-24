"use client";
import { useEffect, useRef } from "react";
import { horsePath } from "../../lib/horse";
import { reducedMotion } from "../../lib/motion";
export function HorseMark({ size = 30 }: { size?: number }) {
  return (
    <svg
      className="horse-mark"
      width={size}
      height={size}
      viewBox="0 0 1000 1000"
      aria-hidden="true"
    >
      <path fill="currentColor" fillRule="evenodd" d={horsePath} />
    </svg>
  );
}
const assembled = new Set<string>();
const FLIP = 700;
/**
 * Parede de células que viram e formam o cavalo. Monta uma vez por visita e
 * depois fica parada: nenhum quadro é desenhado enquanto a pessoa lê os valores.
 */
export function CellWall({
  name,
  center = false,
}: {
  name: string;
  center?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current,
      context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let frame = 0,
      width = 0,
      height = 0;
    function build() {
      const scale = Math.min(devicePixelRatio || 1, 2),
        narrow = width < 420,
        cw = narrow ? 10 : 13,
        ch = narrow ? 7 : 9,
        columns = Math.ceil(width / cw),
        rows = Math.ceil(height / ch),
        side = center
          ? Math.min(width * 0.86, height * 0.62)
          : narrow
            ? Math.min(height * 0.52, width * 0.4)
            : Math.min(height * 0.84, width * 0.42),
        left = center ? (width - side) / 2 : width - side - (narrow ? 16 : 28),
        top = center
          ? height * 0.36 - side / 2
          : narrow
            ? 16
            : (height - side) / 2;
      canvas!.width = width * scale;
      canvas!.height = height * scale;
      let seed = 9;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const cells = Array.from({ length: columns * rows }, (_, i) => {
        const x = (i % columns) * cw,
          y = Math.floor(i / columns) * ch,
          distance = Math.hypot(x - left - side / 2, y - top - side / 2);
        return {
          x,
          y,
          shade: random(),
          delay: (distance / Math.max(width, height)) * 650 + random() * 320,
        };
      });
      // Duas faces prontas: a de trás já traz o recorte do cavalo.
      const face = (horse: boolean) => {
        const image = document.createElement("canvas"),
          paint = image.getContext("2d")!;
        image.width = canvas!.width;
        image.height = canvas!.height;
        paint.scale(scale, scale);
        for (const cell of cells) {
          paint.fillStyle = `rgb(${13 + cell.shade * 7} ${25 + cell.shade * 13} ${29 + cell.shade * 14})`;
          paint.fillRect(cell.x + 0.75, cell.y + 0.75, cw - 1.5, ch - 1.5);
        }
        if (horse) {
          paint.globalCompositeOperation = "source-atop";
          paint.translate(left, top);
          paint.scale(side / 1000, side / 1000);
          paint.fillStyle = "#7efae9";
          paint.fill(new Path2D(horsePath), "evenodd");
        }
        return image;
      };
      const front = face(false),
        back = face(true);
      const rest = () => {
        context!.clearRect(0, 0, canvas!.width, canvas!.height);
        context!.drawImage(back, 0, 0);
      };
      if (assembled.has(name) || reducedMotion()) {
        assembled.add(name);
        rest();
        return;
      }
      const start = performance.now(),
        total = Math.max(...cells.map((c) => c.delay)) + FLIP,
        w = cw * scale,
        h = ch * scale;
      const draw = (now: number) => {
        const time = now - start;
        if (time >= total) {
          assembled.add(name);
          rest();
          return;
        }
        context!.clearRect(0, 0, canvas!.width, canvas!.height);
        for (const cell of cells) {
          const t = Math.min(1, Math.max(0, (time - cell.delay) / FLIP)),
            turn = Math.cos(t * t * (3 - 2 * t) * Math.PI),
            size = Math.abs(turn) * h;
          if (size < 0.5) continue;
          context!.globalAlpha = 0.5 + 0.5 * Math.abs(turn);
          context!.drawImage(
            turn > 0 ? front : back,
            cell.x * scale,
            cell.y * scale,
            w,
            h,
            cell.x * scale,
            cell.y * scale + (h - size) / 2,
            w,
            size,
          );
        }
        context!.globalAlpha = 1;
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect;
      if (
        !next.width ||
        !next.height ||
        (Math.round(next.width) === width && Math.round(next.height) === height)
      )
        return;
      width = Math.round(next.width);
      height = Math.round(next.height);
      cancelAnimationFrame(frame);
      build();
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [name, center]);
  return <canvas className="cell-wall" ref={ref} aria-hidden="true" />;
}
