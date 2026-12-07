"use client";
import createGlobe, { type Arc } from "cobe";
import { useEffect, useRef } from "react";
import { globeRoutes } from "@/lib/data/reference";
import { cn } from "@/lib/cn";

/**
 * Hero globe: one WebGL context, DPR capped at 1.5, pauses off-screen / in background tabs.
 * Horizontal drag rotates (pointer + touch); vertical touch still scrolls the page (touch-action: pan-y).
 */
export function Globe({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let size = wrap.offsetWidth;

    let phi = 3.55; // start facing Asia → Middle East
    const theta = 0.32;
    let velocity = 0;
    let dragging = false;
    let lastX = 0;
    let visible = true;
    let raf = 0;
    let start = performance.now();

    const arcsAt = (time: number): Arc[] =>
      globeRoutes.map((r, i) => {
        const t = ((time / 4200 + i * 0.23) % 1.5) - 0.1;
        const head = Math.min(1, Math.max(0, t));
        const tail = Math.min(1, Math.max(0, t - 0.7));
        return { from: r.from, to: r.to, progress: reduce ? 1 : ([tail, head] as [number, number]) };
      });

    const markers = [
      ...globeRoutes.map((r) => ({ location: r.from, size: 0.025 })),
      { location: [24.71, 46.68] as [number, number], size: 0.06 },
      { location: [21.48, 39.18] as [number, number], size: 0.045 },
      { location: [25.2, 55.27] as [number, number], size: 0.05 },
      { location: [26.43, 50.1] as [number, number], size: 0.035 },
    ];

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: size,
      height: size,
      phi,
      theta,
      dark: 1,
      diffuse: 1.4,
      scale: 1,
      mapSamples: small ? 9000 : 16000,
      mapBrightness: 7,
      mapBaseBrightness: 0.04,
      baseColor: [0.34, 0.31, 0.26],
      markerColor: [0.9, 0.76, 0.48],
      glowColor: [0.16, 0.14, 0.12],
      arcColor: [0.9, 0.78, 0.5],
      arcWidth: 0.55,
      arcHeight: 0.28,
      markerElevation: 0.01,
      markers,
      arcs: arcsAt(0),
      opacity: 0.92,
    });

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      if (!dragging) {
        phi += reduce ? 0 : 0.0018 + velocity;
        velocity *= 0.94;
      }
      globe.update({ phi, theta, arcs: arcsAt(now - start) });
      if (!reduce || dragging) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !document.hidden;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(wrap);
    const onVis = () => {
      visible = !document.hidden;
      if (visible && !raf) {
        start = performance.now() - 1000;
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    const ro = new ResizeObserver(() => {
      const s = wrap.offsetWidth;
      if (Math.abs(s - size) < 2) return;
      size = s;
      globe.update({ width: size, height: size });
    });
    ro.observe(wrap);

    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      velocity = 0;
      canvas.style.cursor = "grabbing";
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      phi += dx / 220;
      velocity = dx / 4000;
    };
    const up = () => {
      dragging = false;
      canvas.style.cursor = "grab";
    };
    canvas.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    requestAnimationFrame(() => (canvas.style.opacity = "1"));

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      globe.destroy();
    };
  }, []);

  return (
    <div ref={wrapRef} className={cn("relative aspect-square w-full", className)}>
      <div aria-hidden className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_50%_40%,rgba(201,164,92,0.14),transparent_68%)]" />
      <canvas
        ref={canvasRef}
        className="relative size-full cursor-grab opacity-0 transition-opacity duration-[1.6s]"
        style={{ touchAction: "pan-y", contain: "layout paint size" }}
        aria-label="Interactive globe showing QAFILA trade lanes"
        role="img"
      />
    </div>
  );
}
