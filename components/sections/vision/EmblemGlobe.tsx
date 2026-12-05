"use client";

import { useEffect, useRef } from "react";
import { geoDistance, geoGraticule10, geoOrthographic, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import { MARK_PATH } from "@/components/brand/logo-paths";

/**
 * The vision, drawn: a globe turning slowly, every continent carrying the Ventrion star, with
 * routes running out from Arabia to each of them. Drawn in the colours of the other drawings.
 * The land outlines (Natural Earth 1:110m) load after the page; the globe rests off screen and
 * holds still for reduced motion.
 */

const LINE = "rgb(24 67 53 / 0.5)";
const GREEN = "#184335";
const SAGE = "#5b796c";
const BURGUNDY = "#b52336";

const C = { x: 240, y: 100 };
const R = 95;
/** The star's own drawing is 759 x 767. */
const STAR = 767;

/** Where each continent's star sits [longitude, latitude]; Arabia is home. */
const HOME: [number, number] = [45, 24];
const CONTINENTS: [number, number][] = [
  [-101, 44],
  [-60, -12],
  [14, 50],
  [20, 6],
  [92, 46],
  [134, -25],
];

export function EmblemGlobe() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const land = el.querySelector<SVGPathElement>("[data-land]")!;
    const grid = el.querySelector<SVGPathElement>("[data-grid]")!;
    const routes = el.querySelector<SVGPathElement>("[data-routes]")!;
    const stars = [...el.querySelectorAll<SVGGElement>("[data-star]")];
    const points = [HOME, ...CONTINENTS];

    const projection = geoOrthographic().scale(R).translate([C.x, C.y]).clipAngle(90).precision(0.4);
    const path = geoPath(projection);
    const graticule = geoGraticule10();
    const lines: GeoPermissibleObjects = { type: "MultiLineString", coordinates: CONTINENTS.map((p) => [HOME, p]) };
    let shapes: GeoPermissibleObjects | null = null;

    let lon = -30;
    const draw = () => {
      projection.rotate([lon, -14]);
      const centre: [number, number] = [-lon, 14];
      grid.setAttribute("d", path(graticule) ?? "");
      if (shapes) land.setAttribute("d", path(shapes) ?? "");
      routes.setAttribute("d", path(lines) ?? "");
      points.forEach((p, i) => {
        const g = stars[i];
        const xy = projection(p);
        const away = geoDistance(p, centre);
        if (!xy || away > Math.PI / 2 - 0.08) {
          g.style.opacity = "0";
          return;
        }
        // stars shrink towards the rim, as if lying on the sphere
        const k = Math.max(0.35, Math.cos(away));
        const size = (i === 0 ? 30 : 22) * k;
        g.style.opacity = String(Math.min(1, (Math.PI / 2 - away) * 3));
        g.setAttribute("transform", `translate(${xy[0] - size / 2} ${xy[1] - size / 2}) scale(${size / STAR})`);
      });
    };

    let alive = true;
    import("world-atlas/land-110m.json").then((mod) => {
      if (!alive) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const topo = (mod.default ?? mod) as any;
      shapes = feature(topo, topo.objects.land) as unknown as GeoPermissibleObjects;
      draw();
    });
    draw();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return () => void (alive = false);

    let frame = 0;
    let last = 0;
    let visible = false;
    const tick = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 0;
      last = t;
      lon += dt * 0.006;
      draw();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    });
    watch.observe(el);
    return () => {
      alive = false;
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg ref={svg} viewBox="0 0 480 200" className="block h-auto w-full overflow-visible" role="img" aria-label="A globe turning slowly, every continent marked with the Ventrion star, with routes running out from Arabia to each.">
      <circle cx={C.x} cy={C.y} r={R + 14} fill="none" stroke={LINE} strokeOpacity={0.35} strokeWidth={0.6} strokeDasharray="2 5" />
      <circle cx={C.x} cy={C.y} r={R} fill="#e3e6dd" fillOpacity={0.55} stroke={LINE} strokeWidth={0.9} />
      <path data-grid fill="none" stroke={LINE} strokeOpacity={0.45} strokeWidth={0.45} />
      <path data-land fill={SAGE} fillOpacity={0.5} stroke={GREEN} strokeOpacity={0.55} strokeWidth={0.5} strokeLinejoin="round" />
      <path data-routes fill="none" stroke={BURGUNDY} strokeOpacity={0.7} strokeWidth={1} strokeDasharray="3 3" className="vm-routes" />
      {[HOME, ...CONTINENTS].map((p, i) => (
        <g key={p.join()} data-star style={{ opacity: 0 }}>
          <path d={MARK_PATH} fillRule="evenodd" fill={i === 0 ? BURGUNDY : GREEN} stroke="#f4f0e6" strokeWidth={40} paintOrder="stroke" />
        </g>
      ))}
    </svg>
  );
}
