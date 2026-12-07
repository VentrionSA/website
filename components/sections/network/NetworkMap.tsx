"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { MARKETS } from "@/lib/content";
import { LAND_PATH, MAP_PROJECTION, MAP_SIZE, NETWORK_PATHS } from "@/lib/geo/network-map";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";
import { ACCENT } from "@/lib/palette";

const { width: MW, height: MH } = MAP_SIZE;

/* Equal Earth (Šavrič, Patterson & Jenny, 2018): the projection the outlines were built with. */
const A1 = 1.340264;
const A2 = -0.081106;
const A3 = 0.000893;
const A4 = 0.003796;
const M = Math.sqrt(3) / 2;

/** Latitude and longitude to map units. */
function project(lat: number, lon: number) {
  const lambda = (lon * Math.PI) / 180;
  const theta = Math.asin(M * Math.sin((lat * Math.PI) / 180));
  const t2 = theta * theta;
  const t6 = t2 * t2 * t2;
  const x = (2 * Math.sqrt(3) * lambda * Math.cos(theta)) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1));
  const y = theta * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
  const { scale, xMax, yTop } = MAP_PROJECTION;
  return { x: scale * (x + xMax), y: scale * (yTop - y) };
}

const POINTS = MARKETS.map((m) => project(m.lat, m.lon));
/** The middle of the network: the camera leans towards it, so more of the network stays in view. */
const CENTRE = {
  x: POINTS.reduce((sum, p) => sum + p.x, 0) / POINTS.length,
  y: POINTS.reduce((sum, p) => sum + p.y, 0) / POINTS.length,
};
/** Map units per degree of longitude, around the network's latitudes. */
const UNITS_PER_DEGREE = (MW / 360) * 0.95;

/* ── The camera: a centre (map units) and a scale (pixels per map unit) ────── */

type Camera = { cx: number; cy: number; s: number };

const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));

/** The whole world, fitted to the box. */
/** The whole sphere, pole to pole (the land itself stops short of the poles). */
const SPHERE = { top: project(90, 0).y, bottom: project(-90, 0).y };

/** The whole world, the complete oval of the globe fitted to the box with a little room. */
function worldCamera(w: number, h: number): Camera {
  // the globe fills the box from pole to pole (no blank band above or below it); on a narrow screen
  // its sides run past the edges, a drag away
  const sh = (SPHERE.bottom - SPHERE.top) * 1.02;
  return { cx: MW / 2, cy: (SPHERE.top + SPHERE.bottom) / 2, s: Math.max(w / (MW * 1.02), h / sh) };
}

/** The Ventrion star, centred on Saudi Arabia's landmass. */
const EMBLEM = { ...project(23.6, 45.1), size: 320 };

/** Close in on a market: about 112 degrees of longitude across a desktop, 60 across a phone. */
function marketCamera(w: number, h: number, index: number): Camera {
  const degrees = w < 640 ? 60 : w < 1024 ? 84 : 112;
  const s = w / (degrees * UNITS_PER_DEGREE);
  const p = POINTS[index];
  const vw = w / s;
  const vh = h / s;
  return {
    cx: clamp(p.x * 0.62 + CENTRE.x * 0.38, vw / 2, MW - vw / 2),
    cy: clamp(p.y * 0.62 + CENTRE.y * 0.38, vh / 2, MH - vh / 2),
    s,
  };
}

/** The whole network at once: Saudi Arabia's west coast on the left edge, Indonesia's east on the right. */
const NET = (() => {
  const xs = [project(24, 34.5).x, project(-5, 141.5).x];
  const ys = [project(56, 90).y, project(-11, 120).y];
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
})();
/** On a phone the frame starts further west (at the Nile), so Saudi Arabia sits clear of the left edge. */
const PHONE_WEST = project(24, 27).x;
function networkCamera(w: number, h: number): Camera {
  const x0 = w < 640 ? Math.min(NET.x0, PHONE_WEST) : NET.x0;
  const dx = NET.x1 - x0;
  const dy = NET.y1 - NET.y0;
  const s = Math.min(w / (dx * 1.04), h / (dy * 1.12));
  return { cx: (x0 + NET.x1) / 2, cy: (NET.y0 + NET.y1) / 2, s };
}

/** A gentle arc between two markets, bowed to the north like a flight path. */
function arcPath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  return `M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${mx.toFixed(1)},${(my - dist * 0.28).toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
}

/** The order the markets' tap areas are stacked in (the smallest last, so on top), and their margins in pixels. */
const HIT_ORDER = ["kazakhstan", "china", "india", "indonesia", "saudi-arabia", "azerbaijan", "qatar", "bahrain"];
const HIT_MARGIN: Record<string, number> = { azerbaijan: 18, qatar: 20, bahrain: 26 };

/** The oceans, named quietly on the water. */
const WATERS = [
  { name: "Atlantic Ocean", lat: 18, lon: -38, ocean: true },
  { name: "Pacific Ocean", lat: 12, lon: 160, ocean: true },
  { name: "Indian Ocean", lat: -18, lon: 78, ocean: true },
  { name: "Arctic Ocean", lat: 79, lon: 100, ocean: true },
  { name: "Southern Ocean", lat: -58, lon: 60, ocean: true },
].map((w) => ({ ...w, ...project(w.lat, w.lon) }));

/** The countries and the graticule: drawn once, never re-rendered as the focus moves. */
const Countries = memo(function Countries({
  onHover,
  onSelect,
}: {
  onHover: (index: number | null) => void;
  onSelect: (index: number, x: number, y: number) => void;
}) {
  const { graticule, outline } = useMemo(() => {
    const meridian = (lon: number) => {
      const pts: string[] = [];
      for (let lat = -90; lat <= 90; lat += 2) {
        const p = project(lat, lon);
        pts.push(`${p.x.toFixed(0)},${p.y.toFixed(0)}`);
      }
      const end = project(90, lon);
      pts.push(`${end.x.toFixed(0)},${end.y.toFixed(0)}`);
      return `M${pts.join("L")}`;
    };
    const lines: string[] = [];
    for (let lon = -165; lon <= 165; lon += 15) lines.push(meridian(lon));
    for (let lat = -45; lat <= 75; lat += 15) {
      const a = project(lat, -180);
      const b = project(lat, 180);
      lines.push(`M${a.x.toFixed(0)},${a.y.toFixed(0)}H${b.x.toFixed(0)}`);
    }
    return { graticule: lines.join(""), outline: meridian(-180) + meridian(180) };
  }, []);

  return (
    <>
      <path d={graticule} fill="none" stroke="rgb(24 67 53 / 0.07)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <path d={outline} fill="none" stroke="rgb(24 67 53 / 0.16)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <path d={LAND_PATH} fill="#d9ddd2" stroke="#f4f0e6" strokeWidth={0.8} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {/* the UAE, drawn as plain land: on the map, not among the markets */}
      <path d={NETWORK_PATHS["united-arab-emirates"]} fill="#d9ddd2" stroke="#f4f0e6" strokeWidth={0.8} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {MARKETS.map((market) => (
        <path
          key={market.id}
          d={NETWORK_PATHS[market.id]}
          fill="#5b796c"
          stroke="#f4f0e6"
          strokeWidth={0.8}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {/* every market's landmass answers a tap or a click, with a margin round it (wider for the
          small ones) so Bahrain or Qatar are as easy to select as China; the smallest sit on top */}
      {HIT_ORDER.map((id) => {
        const i = MARKETS.findIndex((m) => m.id === id);
        if (i < 0) return null;
        return (
          <path
            key={`hit-${id}`}
            d={NETWORK_PATHS[id]}
            fill="transparent"
            stroke="transparent"
            strokeWidth={HIT_MARGIN[id] ?? 8}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            pointerEvents="all"
            className="cursor-pointer"
            onMouseEnter={() => onHover(i)}
            onMouseLeave={() => onHover(null)}
            onClick={(e) => onSelect(i, e.clientX, e.clientY)}
          />
        );
      })}
    </>
  );
});

/** The map fades out towards the edges of its band. */
const EDGE_FADE =
  "linear-gradient(90deg,transparent 0%,#000 5%,#000 95%,transparent 100%),linear-gradient(180deg,transparent 0%,#000 7%,#000 93%,transparent 100%)";

/**
 * The network on a map of the world, in the site's colours: every country in sage, the
 * markets' countries in green, the one in focus in the action colour, with arcs drawn from it to
 * the rest of the network.
 *
 * A camera frames the map. `zoomed` false shows the whole world; true closes in on the
 * market at `cameraIndex` (about a continent's width across), and the camera glides
 * whenever either changes. Markers and the market's name are positioned from the camera,
 * so they keep their size at every zoom.
 */
export function NetworkMap({
  focusIndex,
  cameraIndex,
  zoomed,
  onHover,
  onSelect,
  onInteract,
  calm = false,
}: {
  /** Highlighted in the action colour (hover or selection). */
  focusIndex: number;
  /** The market the visitor last chose: if it is out of view, the map glides to it (the tour never moves the map). */
  cameraIndex: number;
  zoomed: boolean;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
  /** Called whenever the visitor drags, pinches or zooms, so the tour can wait. */
  onInteract?: () => void;
  calm?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const landSvg = useRef<SVGSVGElement>(null);
  const focusSvg = useRef<SVGSVGElement>(null);
  const markerEls = useRef<(HTMLButtonElement | null)[]>([]);
  const labelEl = useRef<HTMLDivElement>(null);
  const waterEls = useRef<(HTMLSpanElement | null)[]>([]);
  const camera = useRef<Camera | null>(null);
  const size = useRef({ w: 0, h: 0 });
  const view = useRef({ zoomed, focusIndex });
  const tween = useRef<gsap.core.Tween | null>(null);
  const [ready, setReady] = useState(false);
  const [dot, setDot] = useState(14);

  const focusPoint = POINTS[focusIndex];
  const focusMarket = MARKETS[focusIndex];

  /** Frames the map from the camera: both layers' viewBox, then the markers and the label. */
  const apply = useCallback(() => {
    const cam = camera.current;
    const { w, h } = size.current;
    if (!cam || !w || !h) return;
    const vw = w / cam.s;
    const vh = h / cam.s;
    const vx = cam.cx - vw / 2;
    const vy = cam.cy - vh / 2;
    const viewBox = `${vx.toFixed(2)} ${vy.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`;
    landSvg.current?.setAttribute("viewBox", viewBox);
    focusSvg.current?.setAttribute("viewBox", viewBox);
    POINTS.forEach((p, i) => {
      const el = markerEls.current[i];
      if (el) el.style.transform = `translate3d(${((p.x - vx) * cam.s).toFixed(1)}px,${((p.y - vy) * cam.s).toFixed(1)}px,0)`;
    });
    WATERS.forEach((p, i) => {
      const el = waterEls.current[i];
      if (el) el.style.transform = `translate3d(${((p.x - vx) * cam.s).toFixed(1)}px,${((p.y - vy) * cam.s).toFixed(1)}px,0)`;
    });
    const label = labelEl.current;
    if (label) {
      const p = POINTS[view.current.focusIndex];
      const x = (p.x - vx) * cam.s;
      label.style.transform = `translate3d(${x.toFixed(1)}px,${((p.y - vy) * cam.s).toFixed(1)}px,0)`;
      label.dataset.side = x > w - 190 ? "left" : "right";
    }
  }, []);

  const target = useCallback((w: number, h: number) => {
    const { zoomed: z } = view.current;
    return z ? networkCamera(w, h) : worldCamera(w, h);
  }, []);

  // Measure the box; on every resize, snap to the current view.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      size.current = { w: width, h: height };
      tween.current?.kill();
      camera.current = target(width, height);
      setDot(3.2 / marketCamera(width, height, 0).s);
      apply();
      setReady(true);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [apply, target]);

  // The market's name follows the focus.
  useLayoutEffect(() => {
    view.current.focusIndex = focusIndex;
    apply();
  }, [focusIndex, apply]);

  /** Glides the camera to a new view: scale on a logarithmic curve so zooming feels even. */
  const glide = useCallback(
    (from: Camera, to: Camera, duration: number, ease = "power3.inOut") => {
      tween.current?.kill();
      if (calm) {
        camera.current = to;
        apply();
        return;
      }
      const ls0 = Math.log(from.s);
      const ls1 = Math.log(to.s);
      const state = { t: 0 };
      tween.current = gsap.to(state, {
        t: 1,
        duration,
        ease,
        onUpdate: () => {
          const t = state.t;
          camera.current = { cx: from.cx + (to.cx - from.cx) * t, cy: from.cy + (to.cy - from.cy) * t, s: Math.exp(ls0 + (ls1 - ls0) * t) };
          apply();
        },
      });
    },
    [apply, calm],
  );

  // Open on the world, then close in on the network.
  useEffect(() => {
    view.current.zoomed = zoomed;
    const from = camera.current;
    const { w, h } = size.current;
    if (!from || !w || !h) return;
    const to = target(w, h);
    glide(from, to, Math.abs(Math.log(to.s) - Math.log(from.s)) > 0.4 ? 2.6 : 1.7, "power2.inOut");
  }, [zoomed, glide, target]);

  useEffect(() => () => void tween.current?.kill(), []);

  /* ── The visitor's own hand: drag, pinch, trackpad pinch, and the zoom buttons ─────── */

  /** Keeps a camera on the map: its scale between the whole world and a close look, its centre over the world. */
  const contain = useCallback((cam: Camera): Camera => {
    const { w, h } = size.current;
    const min = worldCamera(w, h).s;
    const max = networkCamera(w, h).s * 10;
    const s = Math.min(max, Math.max(min, cam.s));
    const vw = w / s;
    const vh = h / s;
    return {
      s,
      cx: clamp(cam.cx, Math.min(vw / 2, MW / 2), Math.max(MW - vw / 2, MW / 2)),
      cy: clamp(cam.cy, Math.min(SPHERE.top + vh / 2, (SPHERE.top + SPHERE.bottom) / 2), Math.max(SPHERE.bottom - vh / 2, (SPHERE.top + SPHERE.bottom) / 2)),
    };
  }, []);

  /** Zooms by a factor about a point in the box, keeping the place under that point still. */
  const zoomAt = useCallback(
    (cam: Camera, factor: number, x: number, y: number): Camera => {
      const { w, h } = size.current;
      const next = contain({ ...cam, s: cam.s * factor });
      const mx = cam.cx + (x - w / 2) / cam.s;
      const my = cam.cy + (y - h / 2) / cam.s;
      return contain({ s: next.s, cx: mx - (x - w / 2) / next.s, cy: my - (y - h / 2) / next.s });
    },
    [contain],
  );

  const interact = useCallback(() => onInteract?.(), [onInteract]);

  const zoomBy = (factor: number) => {
    const from = camera.current;
    const { w, h } = size.current;
    if (!from || !w) return;
    interact();
    glide(from, zoomAt(from, factor, w / 2, h / 2), 0.6, "power2.out");
  };

  // When the visitor chooses a market, glide to it at market zoom so the country fills the view.
  const firstPick = useRef(true);
  useEffect(() => {
    if (firstPick.current) {
      firstPick.current = false;
      return;
    }
    const cam = camera.current;
    const { w, h } = size.current;
    if (!cam || !w) return;
    glide(cam, marketCamera(w, h, cameraIndex), 1.3);
  }, [cameraIndex, glide]);

  // One finger or the mouse pans (on touch screens a vertical swipe still scrolls the page);
  // two fingers pinch to zoom and pan together.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<
    | { mode: "none" }
    | { mode: "drag"; id: number; x: number; y: number; moved: boolean; touch: boolean }
    | { mode: "pinch"; d0: number; mx: number; my: number; cam: Camera }
  >({ mode: "none" });
  const swallowClick = useRef(false);

  const local = (x: number, y: number) => {
    const r = box.current!.getBoundingClientRect();
    return { x: x - r.left, y: y - r.top };
  };
  const pinchState = () => {
    const [a, b] = [...pointers.current.values()];
    const p = local((a.x + b.x) / 2, (a.y + b.y) / 2);
    return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: p.x, my: p.y };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      swallowClick.current = false;
      gesture.current = { mode: "drag", id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, touch: e.pointerType === "touch" };
    } else if (pointers.current.size === 2 && camera.current) {
      tween.current?.kill();
      const { d, mx, my } = pinchState();
      gesture.current = { mode: "pinch", d0: d, mx, my, cam: camera.current };
      swallowClick.current = true;
      for (const id of pointers.current.keys()) {
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(id);
        } catch {
          /* the pointer has already gone */
        }
      }
      interact();
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    const cam = camera.current;
    if (!cam) return;
    if (g.mode === "pinch" && pointers.current.size >= 2) {
      const { d, mx, my } = pinchState();
      const { w, h } = size.current;
      const zoomed = zoomAt(g.cam, d / g.d0, g.mx, g.my);
      // and carry the map with the fingers' midpoint
      camera.current = contain({ ...zoomed, cx: zoomed.cx - (mx - g.mx) / zoomed.s, cy: zoomed.cy - (my - g.my) / zoomed.s });
      void w;
      void h;
      apply();
      return;
    }
    if (g.mode !== "drag" || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = g.touch ? 0 : e.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) < 5) return;
    if (!g.moved) {
      g.moved = true;
      swallowClick.current = true;
      tween.current?.kill();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      interact();
    }
    g.x = e.clientX;
    g.y = e.clientY;
    camera.current = contain({ ...cam, cx: cam.cx - dx / cam.s, cy: cam.cy - dy / cam.s });
    apply();
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) gesture.current = { mode: "none" };
    else if (gesture.current.mode === "pinch") gesture.current = { mode: "none" };
  };

  // A tap or click that ended a drag or a pinch does not also select a country.
  const onClickCapture = (e: React.MouseEvent) => {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    e.stopPropagation();
    e.preventDefault();
  };

  // Pinching on a trackpad (the browser sends it as a wheel with Ctrl), and Safari's own pinch.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey || !camera.current) return;
      e.preventDefault();
      e.stopPropagation();
      tween.current?.kill();
      const p = local(e.clientX, e.clientY);
      camera.current = zoomAt(camera.current, Math.exp(-Math.max(-40, Math.min(40, e.deltaY)) * 0.012), p.x, p.y);
      apply();
      interact();
    };
    type GestureEvt = Event & { scale: number; clientX: number; clientY: number };
    let start: { cam: Camera; x: number; y: number } | null = null;
    const gStart = (e: Event) => {
      e.preventDefault();
      const ge = e as GestureEvt;
      if (!camera.current) return;
      tween.current?.kill();
      const p = local(ge.clientX, ge.clientY);
      start = { cam: camera.current, x: p.x, y: p.y };
    };
    const gChange = (e: Event) => {
      e.preventDefault();
      // pointer events already handle the pinch where the browser sends them for both fingers
      if (!start || gesture.current.mode === "pinch") return;
      camera.current = zoomAt(start.cam, (e as GestureEvt).scale, start.x, start.y);
      apply();
      interact();
    };
    const gEnd = (e: Event) => {
      e.preventDefault();
      start = null;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("gesturestart", gStart);
    el.addEventListener("gesturechange", gChange);
    el.addEventListener("gestureend", gEnd);
    return () => {
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("gesturestart", gStart);
      el.removeEventListener("gesturechange", gChange);
      el.removeEventListener("gestureend", gEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apply, interact, zoomAt]);

  // While the map glides after a click, the country passing under a resting pointer does not take the highlight.
  const hoverQuiet = useRef(0);
  const hover = useCallback(
    (i: number | null) => {
      if (i !== null && Date.now() < hoverQuiet.current) return;
      onHover(i);
    },
    [onHover],
  );

  /**
   * A tap or click on a market (its land or its dot) chooses the dot nearest the finger, so the
   * Gulf's small neighbours are told apart; where several dots crowd round the finger, the map
   * also closes in on that spot so they separate.
   */
  const pick = useCallback(
    (i: number, clientX: number, clientY: number) => {
      const cam = camera.current;
      const { w, h } = size.current;
      if (!cam || !w || !box.current) {
        onSelect(i);
        return;
      }
      const r = box.current.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      const near = POINTS.map((p, n) => ({ n, d: Math.hypot((p.x - cam.cx) * cam.s + w / 2 - x, (p.y - cam.cy) * cam.s + h / 2 - y) }))
        .filter((c) => c.d < 26)
        .sort((a, b) => a.d - b.d);
      onSelect(near.length ? near[0].n : i);
      if (near.length >= 2) {
        hoverQuiet.current = Date.now() + 1300;
        onHover(null);
        const crowd = Math.min(...near.slice(1).map((c) => Math.hypot(
          (POINTS[c.n].x - POINTS[near[0].n].x) * cam.s,
          (POINTS[c.n].y - POINTS[near[0].n].y) * cam.s,
        )));
        // enough to put about 40px between the nearest dots, centred on the crowd
        const factor = Math.min(4, Math.max(1.6, 40 / Math.max(crowd, 1)));
        const mx = near.reduce((sum, c) => sum + POINTS[c.n].x, 0) / near.length;
        const my = near.reduce((sum, c) => sum + POINTS[c.n].y, 0) / near.length;
        interact();
        glide(cam, contain({ s: cam.s * factor, cx: mx, cy: my }), 0.9, "power2.inOut");
      }
    },
    [contain, glide, interact, onHover, onSelect],
  );

  const arcs = useMemo(
    () =>
      POINTS.map((p, i) => (i === focusIndex ? null : { i, d: arcPath(focusPoint, p) })).filter(
        (a): a is { i: number; d: string } => a !== null,
      ),
    [focusIndex, focusPoint],
  );

  return (
    <div
      ref={box}
      className="absolute inset-0 cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClickCapture={onClickCapture}
    >
      {/* Both map layers share one edge fade */}
      <div
        className="absolute inset-0"
        style={{ maskImage: EDGE_FADE, WebkitMaskImage: EDGE_FADE, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
      >
        <svg
          ref={landSvg}
          viewBox={`0 0 ${MW} ${MH}`}
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="World map of Ventrion's network, across the Middle East, Central Asia and Asia."
        >
          <Countries onHover={hover} onSelect={pick} />
        </svg>

        {/* The market in focus, in the action colour, and the arcs drawn from it to the rest of the network */}
        <svg
          ref={focusSvg}
          viewBox={`0 0 ${MW} ${MH}`}
          preserveAspectRatio="xMidYMid meet"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* every market has its action-colour layer; the one in focus fades in as the last fades out */}
          {MARKETS.map((market, i) => (
            <path
              key={market.id}
              d={NETWORK_PATHS[market.id]}
              fill={ACCENT}
              stroke="#f4f0e6"
              strokeWidth={0.8}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              style={{ opacity: i === focusIndex ? 1 : 0, transition: calm ? undefined : "opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1)" }}
            />
          ))}
          <g key={focusIndex} fill="none">
            {arcs.map(({ i, d }, n) => (
              <g key={i}>
                <path
                  id={`arc-${focusIndex}-${i}`}
                  d={d}
                  pathLength={1}
                  stroke="rgb(98 106 103 / 0.65)"
                  strokeWidth={1.1}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  className={calm ? "" : "map-arc"}
                  style={calm ? undefined : { animationDelay: `${n * 70}ms` }}
                />
                {calm ? null : (
                  <circle r={dot} fill={ACCENT}>
                    <animateMotion
                      dur="3.2s"
                      begin={`${0.9 + n * 0.25}s`}
                      repeatCount="indefinite"
                      calcMode="spline"
                      keyPoints="0;1"
                      keyTimes="0;1"
                      keySplines="0.45 0 0.25 1"
                    >
                      <mpath href={`#arc-${focusIndex}-${i}`} />
                    </animateMotion>
                  </circle>
                )}
              </g>
            ))}
          </g>
          {/* the Ventrion star at the heart of Saudi Arabia, drawn as a vector so it stays sharp at every zoom */}
          <svg
            x={EMBLEM.x - EMBLEM.size / 2}
            y={EMBLEM.y - (EMBLEM.size * 767) / 759 / 2}
            width={EMBLEM.size}
            height={(EMBLEM.size * 767) / 759}
            viewBox={MARK_VIEWBOX}
            overflow="visible"
          >
            <path d={MARK_PATH} fill="#f4f0e6" fillRule="evenodd" />
          </svg>
        </svg>

        {/* the oceans and seas, named quietly, faded at the edges with the map */}
        <div className="pointer-events-none absolute inset-0">
          {WATERS.map((w, i) => (
            <span
              key={w.name}
              ref={(el) => {
                waterEls.current[i] = el;
              }}
              aria-hidden="true"
              className="absolute left-0 top-0 will-change-transform"
            >
              <span
                className={`block -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-serif italic text-mark/40 ${
                  w.ocean ? "text-[8.5px] tracking-[0.24em] uppercase sm:text-[13px] sm:tracking-[0.32em]" : "text-[11px] tracking-[0.12em] sm:text-[12.5px]"
                }`}
              >
                {w.name}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Markers and the focused market's name, in HTML so they keep their size at every zoom */}
      <div className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
        {MARKETS.map((market, i) => {
          const focused = i === focusIndex;
          return (
            <button
              key={market.id}
              ref={(el) => {
                markerEls.current[i] = el;
              }}
              type="button"
              tabIndex={-1}
              aria-label={market.name}
              aria-pressed={focused}
              onMouseEnter={() => hover(i)}
              onMouseLeave={() => hover(null)}
              onClick={(e) => pick(i, e.clientX, e.clientY)}
              className="pointer-events-auto absolute left-0 top-0 -ml-3 -mt-3 flex h-6 w-6 items-center justify-center will-change-transform"
              style={{ zIndex: focused ? 3 : 2 }}
            >
              {market.id === "saudi-arabia" ? (
                // Saudi Arabia carries the Ventrion star instead of a dot; a ring breathes round it when it is in focus
                focused && !calm ? <span aria-hidden="true" className="absolute -inset-2 animate-ping rounded-full border border-burgundy/50 [animation-duration:2.2s]" /> : null
              ) : focused ? (
                <>
                  {calm ? null : (
                    <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full border border-burgundy/60 [animation-duration:2.2s]" />
                  )}
                  <span
                    aria-hidden="true"
                    className="relative h-3 w-3 rounded-full border-2 border-paper bg-burgundy shadow-[0_2px_8px_color-mix(in_srgb,var(--color-burgundy-deep)_45%,transparent)]"
                  />
                </>
              ) : (
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full border-[1.5px] border-mark bg-paper transition-transform duration-300 hover:scale-150"
                />
              )}
            </button>
          );
        })}

        <div ref={labelEl} aria-hidden="true" className="group pointer-events-none absolute left-0 top-0 z-[4] will-change-transform">
          <p
            key={focusIndex}
            className="map-label -translate-y-full whitespace-nowrap pb-2 pl-3 font-serif text-[1.05rem] italic leading-none text-ivory group-data-[side=left]:-translate-x-full group-data-[side=left]:pl-0 group-data-[side=left]:pr-3 sm:pl-4 sm:text-[1.3rem] sm:group-data-[side=left]:pr-4"
          >
            <span className="rounded-sm bg-ink/80 px-1.5 py-0.5 backdrop-blur-[2px]">{focusMarket.name}</span>
          </p>
        </div>
      </div>

      {/* zoom, for a mouse (fingers pinch, trackpads pinch) */}
      <div className="absolute right-3 top-3 z-[6] flex flex-col overflow-hidden rounded-sm border border-mark/20 bg-ink/85 shadow-[0_6px_18px_-8px_rgba(18,59,48,0.35)] backdrop-blur-[2px] sm:right-5 sm:top-5">
        {(
          [
            ["Zoom in", 1.6, "+"],
            ["Zoom out", 1 / 1.6, "\u2212"],
          ] as const
        ).map(([label, f, glyph], n) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => zoomBy(f)}
            className={`flex h-9 w-9 items-center justify-center font-sans text-[18px] leading-none text-ivory transition-colors hover:bg-mark/10 ${n ? "border-t border-mark/15" : ""}`}
          >
            {glyph}
          </button>
        ))}
      </div>
    </div>
  );
}
