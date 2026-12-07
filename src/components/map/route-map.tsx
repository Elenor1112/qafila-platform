"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";
import { lanes } from "@/lib/data/reference";

function curve(a: [number, number], b: [number, number], n = 48): [number, number][] {
  const mid: [number, number] = [(a[0] + b[0]) / 2 + Math.abs(a[1] - b[1]) * 0.18, (a[1] + b[1]) / 2];
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * mid[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * mid[1] + t * t * b[1]]);
  }
  return pts;
}

export function lanePoints(laneKey: string): [number, number][] {
  const lane = lanes[laneKey] ?? lanes["CN-SA-sea"];
  return lane.curved ? curve(lane.points[0], lane.points[1]) : lane.points;
}

/** Split a polyline at fraction t (by length). */
function splitAt(pts: [number, number][], t: number) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let target = total * Math.min(Math.max(t, 0), 1);
  const done: [number, number][] = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    if (target <= seg[i]) {
      const f = seg[i] ? target / seg[i] : 0;
      const p: [number, number] = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
      done.push(p);
      return { done, rest: [p, ...pts.slice(i + 1)], pos: p };
    }
    target -= seg[i];
    done.push(pts[i + 1]);
  }
  return { done, rest: [pts[pts.length - 1]], pos: pts[pts.length - 1] };
}

export default function RouteMap({ lane, progress, className }: { lane: string; progress: number; className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);

  useEffect(() => {
    let cancelled = false;
    let map: Leaflet.Map | null = null;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !el.current) return;
      const touch = window.matchMedia("(pointer: coarse)").matches;
      map = L.map(el.current, {
        zoomControl: true,
        attributionControl: true,
        scrollWheelZoom: false,
        dragging: !touch, // never hijack one-finger page scroll on phones
        touchZoom: true,
        worldCopyJump: true,
      });
      mapRef.current = map;
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
        attribution: "Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors",
        maxZoom: 10,
        opacity: 0.8,
      }).addTo(map);
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", { maxZoom: 10, opacity: 0.7 }).addTo(map);

      const pts = lanePoints(lane);
      const { done, rest, pos } = splitAt(pts, progress);
      L.polyline(rest, { color: "#c9a45c", weight: 2, opacity: 0.45, dashArray: "6 8" }).addTo(map);
      L.polyline(done, { color: "#e6cc8f", weight: 3.5, opacity: 0.95, lineCap: "round" }).addTo(map);
      const dot = (c: [number, number], filled: boolean) =>
        L.circleMarker(c, { radius: 6, color: "#c9a45c", weight: 2, fillColor: filled ? "#c9a45c" : "#0a1020", fillOpacity: 1 }).addTo(map!);
      dot(pts[0], true);
      dot(pts[pts.length - 1], progress >= 1);
      if (progress > 0 && progress < 1) {
        const icon = L.divIcon({
          className: "",
          html: `<span style="position:relative;display:block;width:18px;height:18px"><span style="position:absolute;inset:0;border-radius:9999px;background:rgba(230,204,143,.35);animation:qfping 1.8s cubic-bezier(0,0,.2,1) infinite"></span><span style="position:absolute;inset:4px;border-radius:9999px;background:#f5e3b5;box-shadow:0 0 12px #e6cc8f"></span></span><style>@keyframes qfping{75%,100%{transform:scale(2.4);opacity:0}}</style>`,
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });
        L.marker(pos, { icon }).addTo(map);
      }
      map.fitBounds(L.latLngBounds(pts), { padding: [36, 36] });
    })();
    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
    };
  }, [lane, progress]);

  return <div ref={el} className={className} style={{ touchAction: "pan-y" }} />;
}
