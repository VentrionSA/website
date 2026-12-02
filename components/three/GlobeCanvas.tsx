"use client";

import { memo, useEffect, useMemo, useRef, useState, type MutableRefObject, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Line, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import type { Line2, LineSegments2 } from "three-stdlib";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";
import { MARKETS } from "@/lib/content";
import countryData from "@/lib/geo/countries.json";
import { arcPoints, latLonToVector3 } from "./geo";

type Tier = "high" | "low";
/**
 * Pointer state shared between the DOM handlers and the render loop (no React state,
 * so dragging never re-renders anything). `pressed` is set on pointer-down; it becomes
 * a drag only once the pointer has travelled a few pixels, so a plain click still
 * selects a market. The render loop reads `x` every frame and places the globe
 * exactly under the finger.
 */
type DragState = {
  pressed: boolean;
  dragging: boolean;
  /** Pointer x where the drag began, and its latest position (CSS px). */
  startX: number;
  x: number;
  /** Set when a drag begins: the rig records the globe's angle at that instant. */
  fresh: boolean;
  /** Set on pointer-down: stop any glide or turn at once, like catching a spinning globe. */
  caught: boolean;
  /** Recent pointer samples, for the release velocity. */
  samples: { t: number; x: number }[];
  /** Set on release: the angular velocity (rad/s) the globe glides on with. */
  release: number | null;
  /** Trackpad swipes: angle to add on the next frame (the trackpad supplies its own momentum). */
  nudge: number;
  /** Radians per pixel of pointer travel, from the globe's size on screen (see dragSpeed). */
  speed: number;
};

type GlobeProps = {
  /** The market drawn in burgundy (selected, or hovered on the globe or in the list). */
  focusIndex: number;
  /** The market the globe turns to face (selected, or hovered in the list). Hovering a marker on the globe never turns it. */
  orientIndex: number;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
  /** Called when the visitor starts dragging, so the automatic tour can pause. */
  onInteract?: () => void;
  tier: Tier;
  /** Reduced motion: no pulsing highlight or breathing markers. */
  calm?: boolean;
};

type CountryData = { w: number; h: number; countries: { id: string | null; d: string }[] };

const DEG = Math.PI / 180;

/* Palette: a deep green sea; the land a shade lighter, in fine ivory dots; the network solid
   in antique gold with champagne borders; a warm champagne atmosphere at the edge. Burgundy is
   the pop: only the market in focus. */
const OCEAN = "#0d3328";
const LAND = "#15443a";
const LAND_DOT = "rgba(238,230,210,0.8)";
const BORDER = "rgba(238,230,210,0.16)";
const NETWORK_FILL = "#b8955a";
const NETWORK_BORDER = "rgba(252,240,214,0.9)";
const ATMOSPHERE = "#f2d4a0";
const SHEEN = "#fbe7c4";
const BURGUNDY = "#b52336";
const CHAMPAGNE = "#f6dcb0";
const GOLD = "#e0c088";
const PIN = "#fbf6ea";
/** ID mask encoding: market i is stored as (i + 1) * ID_STEP. */
const ID_STEP = 24;
/** The network's corner of the world (degrees): the only part of the map the ID mask covers. */
const ID_REGION = { west: 25, east: 150, south: -15, north: 60 };

/* ── Map textures ──────────────────────────────────────────────────────── */

/**
 * Draws an equirectangular map from the Natural Earth country outlines
 * (lib/geo/countries.json): land, network fills and fine borders, plus a mask
 * recording which network market each texel belongs to, so the shader can
 * highlight the focused market without redrawing. The mask covers only the
 * network's part of the world, at the map's own resolution, and every texel is
 * wholly one market or none (no blended edges that could read as another id).
 */
function useMapTextures(tier: Tier) {
  const gl = useThree((s) => s.gl);
  const textures = useMemo(() => {
    const data = countryData as CountryData;
    const W = tier === "high" ? 4096 : 2048;
    const H = W / 2;
    const scale = W / data.w;
    const paths = data.countries.map((c) => ({
      index: c.id ? MARKETS.findIndex((m) => m.id === c.id) : -1,
      path: new Path2D(c.d),
    }));

    // The land mask: where there is land, at half the map's width. It places the dots, and the
    // shader reads it to let only the sea catch the light.
    const MW = W / 2;
    const MH = MW / 2;
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = MW;
    maskCanvas.height = MH;
    const mctx = maskCanvas.getContext("2d", { willReadFrequently: true })!;
    mctx.scale(MW / data.w, MW / data.w);
    for (const { path } of paths) mctx.fill(path);
    const maskPixels = mctx.getImageData(0, 0, MW, MH).data;
    const landData = new Uint8Array(MW * MH);
    for (let i = 0, a = 3; i < landData.length; i++, a += 4) landData[i] = maskPixels[a];
    const isLand = (lat: number, lon: number) => {
      const x = Math.min(MW - 1, Math.floor(((lon + 180) / 360) * MW));
      const y = Math.min(MH - 1, Math.floor(((90 - lat) / 180) * MH));
      return landData[y * MW + x] > 127;
    };

    const mapCanvas = document.createElement("canvas");
    mapCanvas.width = W;
    mapCanvas.height = H;
    const ctx = mapCanvas.getContext("2d")!;
    ctx.fillStyle = OCEAN;
    ctx.fillRect(0, 0, W, H);
    ctx.lineJoin = "round";
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = LAND;
    for (const { path } of paths) ctx.fill(path);

    // The land in fine dots, spread evenly over the sphere: rows every STEP degrees of latitude,
    // spaced along each row by STEP / cos(latitude), and each dot drawn wider by the same factor
    // so that it reads round on the globe.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const STEP = tier === "high" ? 0.72 : 0.95;
    const radius = (tier === "high" ? 0.2 : 0.24) * STEP * (W / 360);
    ctx.beginPath();
    for (let lat = 90 - STEP / 2; lat > -90; lat -= STEP) {
      const c = Math.max(Math.cos(lat * DEG), 0.2);
      const lonStep = STEP / c;
      const y = ((90 - lat) / 180) * H;
      for (let lon = -180 + lonStep / 2; lon < 180; lon += lonStep) {
        if (!isLand(lat, lon)) continue;
        const x = ((lon + 180) / 360) * W;
        ctx.moveTo(x + radius / c, y);
        ctx.ellipse(x, y, radius / c, radius, 0, 0, Math.PI * 2);
      }
    }
    ctx.fillStyle = LAND_DOT;
    ctx.fill();

    // borders, then the network in gold; widths in map units (one unit is a texel of the sharpest texture)
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = BORDER;
    for (const { path } of paths) ctx.stroke(path);
    ctx.fillStyle = NETWORK_FILL;
    for (const { index, path } of paths) if (index >= 0) ctx.fill(path);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = NETWORK_BORDER;
    for (const { index, path } of paths) if (index >= 0) ctx.stroke(path);

    // The ID mask: each market drawn on its own, and a texel counted as the market's
    // only where the market covers at least half of it.
    const x0 = Math.floor(((ID_REGION.west + 180) / 360) * W);
    const x1 = Math.ceil(((ID_REGION.east + 180) / 360) * W);
    const y0 = Math.floor(((90 - ID_REGION.north) / 180) * H);
    const y1 = Math.ceil(((90 - ID_REGION.south) / 180) * H);
    const iw = x1 - x0;
    const ih = y1 - y0;
    const idData = new Uint8Array(iw * ih);
    const scratch = document.createElement("canvas");
    scratch.width = iw;
    scratch.height = ih;
    const sctx = scratch.getContext("2d", { willReadFrequently: true })!;
    for (const { index, path } of paths) {
      if (index < 0) continue;
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, iw, ih);
      sctx.setTransform(scale, 0, 0, scale, -x0, -y0);
      sctx.fill(path);
      const alpha = sctx.getImageData(0, 0, iw, ih).data;
      for (let i = 0, a = 3; i < idData.length; i++, a += 4) if (alpha[a] >= 128) idData[i] = (index + 1) * ID_STEP;
    }

    const map = new THREE.CanvasTexture(mapCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
    const ids = new THREE.DataTexture(idData, iw, ih, THREE.RedFormat, THREE.UnsignedByteType);
    ids.colorSpace = THREE.NoColorSpace;
    ids.minFilter = THREE.NearestFilter;
    ids.magFilter = THREE.NearestFilter;
    ids.generateMipmaps = false;
    ids.unpackAlignment = 1;
    ids.needsUpdate = true;
    // where the mask sits on the map, in texture coordinates (v runs up from the south pole)
    const idRect = new THREE.Vector4(x0 / W, 1 - y0 / H, iw / W, ih / H);
    const land = new THREE.DataTexture(landData, MW, MH, THREE.RedFormat, THREE.UnsignedByteType);
    land.colorSpace = THREE.NoColorSpace;
    land.minFilter = THREE.LinearFilter;
    land.magFilter = THREE.LinearFilter;
    land.generateMipmaps = false;
    land.unpackAlignment = 1;
    land.needsUpdate = true;
    // Upload now, while the globe is still off-screen, rather than on its first visible frame.
    gl.initTexture(map);
    gl.initTexture(ids);
    gl.initTexture(land);
    return { map, ids, idRect, land };
  }, [gl, tier]);

  useEffect(
    () => () => {
      textures.map.dispose();
      textures.ids.dispose();
      textures.land.dispose();
    },
    [textures],
  );

  return textures;
}

/* ── Globe body: the map on a deep green sphere, lit from the upper left ── */

const bodyVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const bodyFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uIds;
  uniform sampler2D uLand;
  uniform vec4 uIdRect;
  uniform float uFocus;
  uniform float uPulse;
  uniform vec3 uBurgundy;
  uniform vec3 uAtmosphere;
  uniform vec3 uSheen;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec3 albedo = texture2D(uMap, vUv).rgb;
    // the land mask is stored north at the top, as drawn
    float sea = 1.0 - texture2D(uLand, vec2(vUv.x, 1.0 - vUv.y)).r;
    // the focused market deepens to full burgundy
    vec2 idUv = vec2((vUv.x - uIdRect.x) / uIdRect.z, (uIdRect.y - vUv.y) / uIdRect.w);
    float inside = step(0.0, idUv.x) * step(idUv.x, 1.0) * step(0.0, idUv.y) * step(idUv.y, 1.0);
    float id = floor(texture2D(uIds, idUv).r * 255.0 / ${ID_STEP.toFixed(1)} + 0.5) - 1.0;
    float focus = inside * (1.0 - step(0.5, abs(id - uFocus)));
    albedo = mix(albedo, uBurgundy, focus * uPulse);
    // light from the upper left: a soft terminator, the far side deep in shadow
    vec3 n = normalize(vN);
    vec3 v = normalize(vV);
    vec3 l = normalize(vec3(-0.6, 0.55, 0.62));
    float day = smoothstep(-0.4, 0.85, dot(n, l));
    vec3 col = albedo * mix(0.4, 1.14, day);
    // the sea catches the light: a faint, broad sheen on the lit side
    float h = max(dot(n, normalize(l + v)), 0.0);
    col += uSheen * pow(h, 6.0) * 0.035 * sea;
    // a warm atmosphere along the edge, brightest on the side the light comes from
    float facing = max(dot(n, v), 0.0);
    col = mix(col, uAtmosphere, pow(1.0 - facing, 4.2) * mix(0.12, 0.9, day));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function GlobeBody({ focusIndex, tier, calm }: { focusIndex: number; tier: Tier; calm: boolean }) {
  const { map, ids, idRect, land } = useMapTextures(tier);

  const { body, graticule } = useMemo(() => {
    const body = new THREE.ShaderMaterial({
      vertexShader: bodyVertex,
      fragmentShader: bodyFragment,
      uniforms: {
        uMap: { value: null },
        uIds: { value: null },
        uLand: { value: null },
        uIdRect: { value: new THREE.Vector4() },
        uFocus: { value: 0 },
        uPulse: { value: 0.85 },
        uBurgundy: { value: new THREE.Color(BURGUNDY) },
        uAtmosphere: { value: new THREE.Color(ATMOSPHERE) },
        uSheen: { value: new THREE.Color(SHEEN) },
      },
    });
    // hairline graticule every 30°
    const verts: number[] = [];
    const v = new THREE.Vector3();
    const w = new THREE.Vector3();
    for (let lat = -60; lat <= 60; lat += 30) {
      for (let lon = -180; lon < 180; lon += 2) {
        latLonToVector3(lat, lon, 1.001, v);
        latLonToVector3(lat, lon + 2, 1.001, w);
        verts.push(v.x, v.y, v.z, w.x, w.y, w.z);
      }
    }
    for (let lon = -180; lon < 180; lon += 30) {
      for (let lat = -88; lat < 88; lat += 2) {
        latLonToVector3(lat, lon, 1.001, v);
        latLonToVector3(lat + 2, lon, 1.001, w);
        verts.push(v.x, v.y, v.z, w.x, w.y, w.z);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    const lineMat = new THREE.LineBasicMaterial({ color: CHAMPAGNE, transparent: true, opacity: 0.11, depthWrite: false });
    return { body, graticule: new THREE.LineSegments(geo, lineMat) };
  }, []);

  useEffect(() => {
    body.uniforms.uMap.value = map;
    body.uniforms.uIds.value = ids;
    body.uniforms.uLand.value = land;
    body.uniforms.uIdRect.value = idRect;
  }, [body, map, ids, idRect, land]);

  useEffect(() => {
    body.uniforms.uFocus.value = focusIndex;
  }, [body, focusIndex]);

  useFrame(({ clock }) => {
    body.uniforms.uPulse.value = calm ? 0.85 : 0.85 + 0.15 * Math.sin(clock.getElapsedTime() * 2.2);
  });

  useEffect(
    () => () => {
      body.dispose();
      graticule.geometry.dispose();
      (graticule.material as THREE.Material).dispose();
    },
    [body, graticule],
  );

  return (
    <>
      <mesh material={body}>
        <sphereGeometry args={[1, 128, 96]} />
      </mesh>
      <primitive object={graticule} />
    </>
  );
}

/* ── Market markers ────────────────────────────────────────────────────── */

// Shared, fixed geometries: a marker's size changes by scale, never by rebuilding geometry.
const PIN_GEOMETRY = new THREE.CircleGeometry(1, 32);
const RIM_GEOMETRY = new THREE.RingGeometry(1, 1.3, 40);
const PULSE_GEOMETRY = new THREE.RingGeometry(0.02, 0.023, 48);
const HIT_GEOMETRY = new THREE.SphereGeometry(0.055, 12, 12);
const PIN_SIZE = { rest: 0.0105, focused: 0.0145 };

const Marker = memo(function Marker({
  index,
  focused,
  calm,
  emblem = false,
  drag,
  onHover,
  onSelect,
}: {
  index: number;
  focused: boolean;
  calm: boolean;
  /** Marked by the Ventrion emblem (HomeBase) instead of a pin: only the hit area is drawn here. */
  emblem?: boolean;
  drag: MutableRefObject<DragState>;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
}) {
  const market = MARKETS[index];
  const group = useRef<THREE.Group>(null);
  const pin = useRef<THREE.Mesh>(null);
  const rim = useRef<THREE.Mesh>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const size = useRef(focused ? PIN_SIZE.focused : PIN_SIZE.rest);
  const position = useMemo(() => latLonToVector3(market.lat, market.lon, 1.006), [market]);
  // flat on the surface, facing outwards: the discs and rings are drawn facing +z
  const quaternion = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), position.clone().normalize()),
    [position],
  );
  const world = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    size.current = THREE.MathUtils.damp(size.current, focused ? PIN_SIZE.focused : PIN_SIZE.rest, 10, Math.min(delta, 0.1));
    pin.current?.scale.setScalar(size.current);
    rim.current?.scale.setScalar(size.current);
    if (pulse.current) {
      const phase = calm ? 0.35 : (clock.getElapsedTime() * 0.55 + index * 0.21) % 1;
      pulse.current.scale.setScalar(1 + phase * (focused ? 2.4 : 1.6));
      (pulse.current.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * (focused ? 0.9 : 0.45);
    }
  });

  const isFacing = (event: ThreeEvent<PointerEvent | MouseEvent>) => {
    event.object.getWorldPosition(world);
    return world.z > 0.15;
  };

  return (
    <group ref={group} position={position} quaternion={quaternion}>
      {emblem ? null : (
        <>
          <mesh ref={pin} geometry={PIN_GEOMETRY} renderOrder={3}>
            <meshBasicMaterial color={PIN} toneMapped={false} depthWrite={false} transparent />
          </mesh>
          <mesh ref={rim} geometry={RIM_GEOMETRY} renderOrder={3}>
            <meshBasicMaterial color={focused ? BURGUNDY : GOLD} toneMapped={false} depthWrite={false} transparent side={THREE.DoubleSide} />
          </mesh>
          <mesh ref={pulse} geometry={PULSE_GEOMETRY} renderOrder={3}>
            <meshBasicMaterial color={focused ? BURGUNDY : CHAMPAGNE} transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
      {/* Generous invisible hit area */}
      <mesh
        geometry={HIT_GEOMETRY}
        onPointerOver={(e) => {
          // While the globe is being dragged, markers passing under the pointer are ignored.
          if (drag.current.dragging || !isFacing(e)) return;
          e.stopPropagation();
          document.body.style.cursor = "pointer";
          onHover(index);
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
          if (!drag.current.dragging) onHover(null);
        }}
        onClick={(e) => {
          if (drag.current.dragging || !isFacing(e)) return;
          e.stopPropagation();
          onSelect(index);
        }}
      >
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
});

/* ── Home base: the Ventrion emblem, in white, at the heart of Saudi Arabia ── */

/** Width of the emblem across the globe (radius 1): about two fifths of Saudi Arabia. */
const EMBLEM_SIZE = 0.15;

/** The Ventrion mark as flat geometry, from the same vector path as the logo, one unit = the globe's radius. */
function createEmblemGeometry() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_VIEWBOX}"><path d="${MARK_PATH}" fill-rule="evenodd"/></svg>`;
  const shapes = new SVGLoader().parse(svg).paths.flatMap((path) => SVGLoader.createShapes(path));
  const geometry = new THREE.ShapeGeometry(shapes, 12);
  const [, , w, h] = MARK_VIEWBOX.split(" ").map(Number);
  const s = EMBLEM_SIZE / Math.max(w, h);
  geometry.scale(s, -s, 1); // SVG runs downwards
  geometry.center();
  return geometry;
}

function HomeBase() {
  const home = MARKETS.find((m) => m.id === "saudi-arabia")!;
  // just clear of the surface, and of the route lines that start beneath it
  const position = useMemo(() => latLonToVector3(home.lat, home.lon, 1.012), [home]);
  // flat on the surface and upright: its top points due north, as on a map
  const quaternion = useMemo(() => {
    const up = position.clone().normalize();
    const north = new THREE.Vector3(0, 1, 0).addScaledVector(up, -up.y).normalize();
    const east = new THREE.Vector3().crossVectors(north, up);
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(east, north, up));
  }, [position]);
  const geometry = useMemo(createEmblemGeometry, []);
  const group = useRef<THREE.Group>(null);
  const world = useMemo(() => new THREE.Vector3(), []);
  const toCamera = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  // drawn only on the side of the globe facing the viewer
  useFrame(({ camera }) => {
    if (!group.current) return;
    group.current.getWorldPosition(world);
    toCamera.copy(camera.position).sub(world).normalize();
    group.current.visible = world.normalize().dot(toCamera) > 0.05;
  });

  return (
    <group ref={group} position={position} quaternion={quaternion}>
      <mesh geometry={geometry} renderOrder={6}>
        <meshBasicMaterial color="#fdfcf8" toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ── Routes: the network, alive ────────────────────────────────────────── */

const DOT_GEOMETRY = new THREE.SphereGeometry(1, 12, 10);
/** Seconds: each route draws out, then a light travels it, rests, and goes again. */
const ROUTE = { draw: 1.1, stagger: 0.08, travel: 2.6, rest: 1.2 };

/**
 * One route from the market in focus: a fine champagne line that draws itself out along the
 * great circle, then a light that keeps travelling it outwards.
 */
function Route({ points, order, calm }: { points: THREE.Vector3[]; order: number; calm: boolean }) {
  const line = useRef<Line2 | LineSegments2>(null);
  const light = useRef<THREE.Mesh>(null);
  const born = useRef<number | null>(null);
  const segments = points.length - 1;

  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (born.current === null) born.current = now;
    const age = now - born.current - order * ROUTE.stagger;
    const geometry = line.current?.geometry as THREE.InstancedBufferGeometry | undefined;
    if (geometry) {
      const drawn = calm ? 1 : THREE.MathUtils.clamp(age / ROUTE.draw, 0, 1);
      geometry.instanceCount = Math.round((1 - Math.pow(1 - drawn, 3)) * segments);
    }
    const dot = light.current;
    if (!dot) return;
    const t = calm || age < ROUTE.draw ? -1 : ((age - ROUTE.draw) % (ROUTE.travel + ROUTE.rest)) / ROUTE.travel;
    dot.visible = t >= 0 && t <= 1;
    if (!dot.visible) return;
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const f = eased * segments;
    const i = Math.min(Math.floor(f), segments - 1);
    dot.position.lerpVectors(points[i], points[i + 1], f - i);
  });

  return (
    <>
      <Line ref={line} points={points} color={CHAMPAGNE} lineWidth={1.25} transparent opacity={0.62} depthWrite={false} />
      <mesh ref={light} geometry={DOT_GEOMETRY} scale={0.0085} visible={false} renderOrder={4}>
        <meshBasicMaterial color={SHEEN} toneMapped={false} />
      </mesh>
    </>
  );
}

/** Routes from the market in focus to the rest of the network, drawn afresh whenever the focus moves. */
function Routes({ focusIndex, calm }: { focusIndex: number; calm: boolean }) {
  const routes = useMemo(() => {
    const from = MARKETS[focusIndex];
    return MARKETS.flatMap((to, i) => (i === focusIndex ? [] : [{ i, points: arcPoints(from, to, { radius: 1.004, segments: 72 }) }]));
  }, [focusIndex]);

  return (
    <group key={focusIndex}>
      {routes.map((route, n) => (
        <Route key={route.i} points={route.points} order={n} calm={calm} />
      ))}
    </group>
  );
}

/* ── Atmosphere: a warm halo just beyond the edge ─────────────────────── */

/** The halo's radius (the globe's is 1), and how far round its back faces the glow reaches. */
const HALO = 1.07;
const HALO_EDGE = Math.sqrt(1 - 1 / (HALO * HALO));

const haloVertex = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const haloFragment = /* glsl */ `
  uniform vec3 uColor;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    // seen from inside: strongest at the globe's edge, gone at the halo's own
    float t = clamp(-dot(normalize(vN), normalize(vV)) / ${HALO_EDGE.toFixed(4)}, 0.0, 1.0);
    gl_FragColor = vec4(uColor, pow(t, 2.4) * 0.5);
    #include <colorspace_fragment>
  }
`;

function Atmosphere() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: haloVertex,
        fragmentShader: haloFragment,
        uniforms: { uColor: { value: new THREE.Color(ATMOSPHERE) } },
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh material={material} scale={HALO} raycast={() => null}>
      <sphereGeometry args={[1, 96, 64]} />
    </mesh>
  );
}

/* ── Orbits: two fine rings round the globe, a light travelling each ───── */

/**
 * Each orbit: its radius, its tilt towards the viewer (about x: the front of the ring passes
 * low across the globe) and across the screen (about z), the seconds for one turn, and where
 * its light starts.
 */
const ORBITS = [
  { radius: 1.2, tiltX: -52, tiltZ: -10, period: 19, phase: 0.15 },
  { radius: 1.31, tiltX: -66, tiltZ: 13, period: 27, phase: 0.62 },
];

function Orbits({ calm }: { calm: boolean }) {
  const orbits = useMemo(
    () =>
      ORBITS.map((orbit) => {
        const matrix = new THREE.Matrix4().makeRotationZ(orbit.tiltZ * DEG).multiply(new THREE.Matrix4().makeRotationX(orbit.tiltX * DEG));
        const points = Array.from({ length: 181 }, (_, i) => {
          const a = (i / 180) * Math.PI * 2;
          return new THREE.Vector3(Math.cos(a) * orbit.radius, Math.sin(a) * orbit.radius, 0).applyMatrix4(matrix);
        });
        return { ...orbit, matrix, points };
      }),
    [],
  );
  const lights = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    orbits.forEach((orbit, i) => {
      const light = lights.current[i];
      if (!light) return;
      const a = (calm ? orbit.phase : t / orbit.period + orbit.phase) * Math.PI * 2;
      light.position.set(Math.cos(a) * orbit.radius, Math.sin(a) * orbit.radius, 0).applyMatrix4(orbit.matrix);
    });
  });

  return (
    <group>
      {orbits.map((orbit, i) => (
        <group key={orbit.radius}>
          <Line points={orbit.points} color={CHAMPAGNE} lineWidth={1} transparent opacity={i ? 0.3 : 0.45} depthWrite={false} raycast={() => null} />
          <mesh
            ref={(mesh) => {
              lights.current[i] = mesh;
            }}
            geometry={DOT_GEOMETRY}
            scale={0.017}
            renderOrder={5}
            raycast={() => null}
          >
            <meshBasicMaterial color={SHEEN} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ── Rotation rig ──────────────────────────────────────────────────────── */

function targetFor(index: number) {
  const m = MARKETS[index];
  const v = latLonToVector3(m.lat, m.lon, 1);
  return { y: -Math.atan2(v.x, v.z), x: m.lat * DEG * 0.78 + 0.06 };
}

/** How much of its canvas the globe fills, edge to edge. */
const FILL = 0.94;
const CAMERA_DISTANCE = 4.6;
/** The field of view that frames the sphere at FILL of the canvas height. */
const FOV = (2 * Math.atan(Math.tan(Math.asin(1 / CAMERA_DISTANCE)) / FILL) * 180) / Math.PI;
/**
 * Radians per pixel: dragging across the globe from edge to edge turns it about half a
 * turn, as it would turn a real globe under the hand, whatever its size on screen.
 */
const dragSpeed = (el: HTMLElement) => 3 / Math.max(el.clientHeight * FILL, 1);
const TURN_STIFFNESS = 3.6; // critically damped spring for turning to a market: eases in and out
const GLIDE_FRICTION = 2.2; // how quickly a flick slows to a stop
const MAX_GLIDE = 9; // rad/s
const STEP = 1 / 240; // integration sub-step, so motion is identical at 60 Hz or 120 Hz

type Axis = { value: number; vel: number; target: number };

/**
 * Turns the globe. Three kinds of motion, never mixed:
 * - drag: the angle is set directly from the pointer every frame (1:1, no smoothing, no lag);
 * - glide: after a flick, the release speed decays smoothly to rest;
 * - turn: a critically damped spring to the chosen market, starting from the current
 *   speed, so it eases in and out with no jolt or overshoot.
 * After a drag the globe stays where it was left until a market is chosen again.
 */
function Rig({ orientIndex, drag, children }: { orientIndex: number; drag: MutableRefObject<DragState>; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const start = useMemo(() => targetFor(orientIndex), []); // eslint-disable-line react-hooks/exhaustive-deps
  const yaw = useRef<Axis & { mode: "rest" | "turn" | "glide" | "drag"; grabbedAt: number }>({
    value: start.y,
    vel: 0,
    target: start.y,
    mode: "rest",
    grabbedAt: start.y,
  });
  const tilt = useRef<Axis>({ value: start.x, vel: 0, target: start.x });

  useEffect(() => {
    const next = targetFor(orientIndex);
    const y = yaw.current;
    const twoPi = Math.PI * 2;
    // the equivalent angle closest to where the globe is now
    y.target = next.y + Math.round((y.value - next.y) / twoPi) * twoPi;
    tilt.current.target = next.x;
    if (y.mode !== "drag") y.mode = "turn";
  }, [orientIndex]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const s = drag.current;
    const y = yaw.current;
    const t = tilt.current;

    if (s.caught) {
      s.caught = false;
      if (y.mode === "glide" || y.mode === "turn") {
        y.mode = "rest";
        y.vel = 0;
      }
    }
    if (s.nudge !== 0 && !s.dragging) {
      y.value += s.nudge;
      s.nudge = 0;
      y.vel = 0;
      y.mode = "rest";
    }
    if (s.dragging) {
      if (s.fresh) {
        s.fresh = false;
        y.grabbedAt = y.value;
      }
      y.mode = "drag";
      y.vel = 0;
      y.value = y.grabbedAt + (s.x - s.startX) * s.speed;
    } else if (y.mode === "drag") {
      const v = s.release ?? 0;
      s.release = null;
      y.vel = v;
      y.mode = Math.abs(v) > 0.05 ? "glide" : "rest";
    }

    const k = TURN_STIFFNESS * TURN_STIFFNESS;
    const c = 2 * TURN_STIFFNESS;
    let remaining = Math.min(delta, 0.1);
    while (remaining > 1e-6) {
      const h = Math.min(remaining, STEP);
      remaining -= h;
      if (y.mode === "glide") {
        y.value += y.vel * h;
        y.vel *= Math.exp(-GLIDE_FRICTION * h);
        if (Math.abs(y.vel) < 0.01) {
          y.vel = 0;
          y.mode = "rest";
        }
      } else if (y.mode === "turn") {
        y.vel += (k * (y.target - y.value) - c * y.vel) * h;
        y.value += y.vel * h;
        if (Math.abs(y.target - y.value) < 1e-5 && Math.abs(y.vel) < 1e-4) {
          y.value = y.target;
          y.vel = 0;
          y.mode = "rest";
        }
      }
      t.vel += (k * (t.target - t.value) - c * t.vel) * h;
      t.value += t.vel * h;
    }

    g.rotation.y = y.value;
    g.rotation.x = t.value;
  });

  return (
    <group ref={group} rotation={[start.x, start.y, 0]}>
      {children}
    </group>
  );
}

/**
 * Release velocity (rad/s) from the pointer's final ~100 ms of movement, using at least
 * two samples so it also works where the browser delivers moves sparsely. Zero when the
 * pointer had come to rest before it was lifted.
 */
function releaseVelocity(samples: { t: number; x: number }[], now: number, speed: number) {
  if (samples.length < 2) return 0;
  const last = samples[samples.length - 1];
  if (now - last.t > 100) return 0;
  let i = samples.length - 2;
  while (i > 0 && last.t - samples[i - 1].t <= 100) i--;
  const first = samples[i];
  const dt = last.t - first.t;
  if (dt < 4) return 0;
  const v = ((last.x - first.x) / dt) * 1000 * speed;
  return Math.max(-MAX_GLIDE, Math.min(MAX_GLIDE, v));
}

export default function GlobeCanvas({ focusIndex, orientIndex, onHover, onSelect, onInteract, tier, calm = false }: GlobeProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState>({
    pressed: false,
    dragging: false,
    startX: 0,
    x: 0,
    fresh: false,
    caught: false,
    samples: [],
    release: null,
    nudge: 0,
    speed: 0.006,
  });
  const [active, setActive] = useState(false);

  // Resolution: as sharp as the screen allows, stepped down automatically if the device
  // cannot hold its full frame rate, so rotation never drops frames.
  const cap = tier === "high" ? 1.75 : 1.4;
  const [dpr, setDpr] = useState(() => Math.min(typeof window === "undefined" ? 1 : window.devicePixelRatio || 1, cap));
  // On high-density screens the pixels already smooth the edges; skip multisampling there.
  const gl = useMemo(
    () => ({
      antialias: typeof window === "undefined" || (window.devicePixelRatio || 1) < 1.5,
      alpha: true,
      powerPreference: "high-performance" as const,
    }),
    [],
  );
  const camera = useMemo(() => ({ position: [0, 0, CAMERA_DISTANCE] as [number, number, number], fov: FOV, near: 0.1, far: 20 }), []);

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    state.pressed = false;
    if (!state.dragging) return;
    state.release = releaseVelocity(state.samples, e.timeStamp, state.speed);
    state.samples = [];
    state.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Two-finger horizontal swipes on a trackpad turn the globe too (vertical scrolling stays with the page).
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) < 1 || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      event.stopPropagation(); // keep the smooth-scroller from nudging the page
      drag.current.nudge -= event.deltaX * (event.deltaMode === 1 ? 16 : 1) * dragSpeed(el);
      onInteract?.();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [onInteract]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let inView = false;
    const update = () => setActive(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <div
      ref={wrap}
      className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={(e) => {
        const state = drag.current;
        state.pressed = true;
        state.caught = true;
        state.speed = dragSpeed(e.currentTarget);
        state.startX = e.clientX;
        state.x = e.clientX;
        state.samples = [{ t: e.timeStamp, x: e.clientX }];
      }}
      onPointerMove={(e) => {
        const state = drag.current;
        if (!state.pressed) return;
        // every intermediate position the browser recorded, for an exact release speed
        const native = e.nativeEvent;
        const points = typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [];
        for (const p of points.length ? points : [native]) state.samples.push({ t: p.timeStamp, x: p.clientX });
        if (state.samples.length > 48) state.samples.splice(0, state.samples.length - 48);
        state.x = e.clientX;
        if (!state.dragging) {
          if (Math.abs(e.clientX - state.startX) < 5) return;
          // It is a drag: take the pointer so markers underneath stop reacting, and pause the tour.
          state.dragging = true;
          state.fresh = true;
          state.startX = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
          document.body.style.cursor = "";
          onHover(null);
          onInteract?.();
        }
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={(e) => {
        // Only our own capture ending counts. On touch screens the canvas holds the
        // finger first and loses it the moment the drag starts; that event bubbles
        // up here and must not cancel the drag.
        if (e.target !== e.currentTarget) return;
        drag.current.dragging = false;
        drag.current.pressed = false;
      }}
    >
      <Canvas frameloop={active ? "always" : "never"} dpr={dpr} gl={gl} camera={camera}>
        <PerformanceMonitor
          flipflops={3}
          onDecline={() => setDpr((d) => Math.max(1, Math.round((d - 0.25) * 100) / 100))}
          onIncline={() => setDpr((d) => Math.min(cap, Math.round((d + 0.25) * 100) / 100))}
          onFallback={() => setDpr(1)}
        />
        <Rig orientIndex={orientIndex} drag={drag}>
          <GlobeBody focusIndex={focusIndex} tier={tier} calm={calm} />
          <Routes focusIndex={focusIndex} calm={calm} />
          {MARKETS.map((market, i) => (
            <Marker
              key={market.id}
              index={i}
              focused={i === focusIndex}
              calm={calm}
              emblem={market.id === "saudi-arabia"}
              drag={drag}
              onHover={onHover}
              onSelect={onSelect}
            />
          ))}
          <HomeBase />
        </Rig>
        <Atmosphere />
        <Orbits calm={calm} />
      </Canvas>
    </div>
  );
}
