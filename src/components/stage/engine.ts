import { publishStage, stageInputs } from './bus';
import { approach, clamp, easeInOut, lerp, ramp, smooth } from './math';
import { PREVIEW, scenes } from './scenes';
import { prepareShape, SEGMENTS, SegmentBuffer, SegmentWriter } from './segments';
import type { PreparedShape } from './segments';
import { cluster } from './shapes/cluster';
import { glyph } from './shapes/glyph';
import { hexagon } from './shapes/hexagon';
import { layers } from './shapes/layers';
import { pipeline } from './shapes/pipeline';
import { services } from './shapes/services';
import { stream } from './shapes/stream';
import { system } from './shapes/system';
import type { Env, Extras, Face, Light, Params, Role, Scene, Shape, ShapeId, V3 } from './types';

const SHAPES: Record<ShapeId, Shape> = { stream, system, hexagon, cluster, pipeline, services, layers, glyph };
const ZERO: Params = { wave: 0, topic: 0, migrate: 0, incident: 0, heal: 0, build: 0, flow: 0 };
const PARAM_KEYS = Object.keys(ZERO) as (keyof Params)[];

/** Abaixo disso o desenho fica no topo e o texto embaixo (mesmo limite do CSS) */
const SMALL_SCREEN = 1024;
/** Parte do percurso usada para escalonar a chegada dos segmentos */
const STAGGER = 0.42;
/** Tempo que uma cena precisa ficar ativa antes de a luz da página mudar */
const LIGHT_DELAY = 0.14;
/** Duração da troca entre as prévias da abertura, em segundos */
const PREVIEW_TIME = 0.95;
const labelFont = (size: number) => `500 ${size}px "Monaspace Neon", ui-monospace, monospace`;

type Rgba = [number, number, number, number];
const TOKENS = { bg: '--bg', fg: '--fg', line: '--line', accent: '--accent', alert: '--alert' } as const;
type Palette = Record<keyof typeof TOKENS, Rgba>;

const parseColor = (value: string): Rgba => {
  const text = value.trim();
  if (text.startsWith('#')) {
    const n = parseInt(text.slice(1, 7), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const parts = text.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  return [parts[0], parts[1], parts[2], parts[3] ?? 1];
};

const readPalette = (): Palette => {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    Object.entries(TOKENS).map(([name, token]) => [name, parseColor(style.getPropertyValue(token))]),
  ) as Palette;
};

interface Camera {
  yaw: number;
  pitch: number;
  scale: number;
  ox: number;
  oy: number;
}

interface Projection extends Camera {
  cy: number;
  sy: number;
  cp: number;
  sp: number;
}

const RAD = Math.PI / 180;
const withTrig = (camera: Camera): Projection => ({
  ...camera,
  cy: Math.cos(camera.yaw * RAD),
  sy: Math.sin(camera.yaw * RAD),
  cp: Math.cos(camera.pitch * RAD),
  sp: Math.sin(camera.pitch * RAD),
});

const spanOf = (points: V3[], axis: 0 | 1 | 2) => {
  const values = points.map((p) => p[axis]);
  return [Math.min(...values), Math.max(...values)];
};
const centreOf = (points: V3[]): V3 => {
  const middle = (axis: 0 | 1 | 2) => {
    const [min, max] = spanOf(points, axis);
    return (min + max) / 2;
  };
  return [middle(0), middle(1), middle(2)];
};

const emptyExtras = (): Extras => ({ faces: [], labels: [], lines: [], dots: [] });

/** O que está na tela agora, em pixels: ponto de partida das trocas de prévia */
const snapshot = () => ({
  xy: new Float32Array(SEGMENTS * 4),
  opacity: new Float32Array(SEGMENTS),
  accent: new Float32Array(SEGMENTS),
  alert: new Float32Array(SEGMENTS),
});

export const createStage = (canvas: HTMLCanvasElement) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => undefined;

  const root = document.documentElement;
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const touchQuery = matchMedia('(pointer: coarse)');

  let width = 0;
  let height = 0;
  let labelSize = 12;
  let stops: { index: number; start: number; end: number }[] = [];
  let position = 0;
  let palette = readPalette();
  let paletteUntil = 0;
  let light = (root.dataset.light as Light | undefined) ?? 'escuro';
  let pendingLight: Light = light;
  let pendingFor = 0;
  let last = performance.now();
  let frameId = 0;
  let signature = '';

  const shown = snapshot();
  const held = snapshot();
  let source = '';
  let blend = 1;

  const pointer = { x: 0.5, y: 0.5, seen: -Infinity };
  const sway = { x: 0, y: 0 };
  const env: Env = {
    time: 0,
    dt: 0,
    yaw: 0,
    px: 0,
    py: 0,
    layer: -1,
    events: stageInputs.events,
    pods: stageInputs.pods,
    small: false,
  };

  const bufferA = new SegmentBuffer();
  const bufferB = new SegmentBuffer();
  const mixed = new SegmentBuffer();
  const prepared = new Map<ShapeId, PreparedShape>();
  const prepare = (id: ShapeId) => {
    let item = prepared.get(id);
    if (!item) {
      item = prepareShape(SHAPES[id], ZERO, { ...env, dt: 0, events: [] });
      prepared.set(id, item);
    }
    return item;
  };

  const resize = () => {
    const nextWidth = window.innerWidth;
    const nextHeight = window.innerHeight;
    // No celular a barra do navegador entra e sai durante a rolagem. Ignorar isso evita saltos no desenho.
    const onlyToolbar = touchQuery.matches && nextWidth === width && Math.abs(nextHeight - height) < 140;
    if (!onlyToolbar) {
      width = nextWidth;
      height = nextHeight;
      env.small = width < SMALL_SCREEN;
      labelSize = Math.round(12 * clamp(width / 1600, 1, 1.4));
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    measure();
  };

  const measure = () => {
    stops = [];
    scenes.forEach((scene, index) => {
      const element = document.querySelector<HTMLElement>(`[data-scene="${scene.id}"]`);
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const middle = rect.top + window.scrollY + rect.height / 2;
      // Blocos mais altos que a tela mantêm a cena até o fim
      const hold = Math.max(0, (rect.height - height) / 2) + height * 0.13;
      stops.push({ index, start: middle - hold, end: middle + hold });
    });
    for (let i = 1; i < stops.length; i++) {
      const before = stops[i - 1];
      const after = stops[i];
      if (before.end > after.start) before.end = after.start = (before.end + after.start) / 2;
    }
    signature = '';
  };

  const locate = () => {
    const y = window.scrollY + height / 2;
    if (!stops.length || y <= stops[0].end) return stops[0]?.index ?? 0;
    for (let i = 1; i < stops.length; i++) {
      const before = stops[i - 1];
      const after = stops[i];
      if (y < after.start) {
        return before.index + (after.index - before.index) * ((y - before.end) / (after.start - before.end || 1));
      }
      if (y <= after.end) return after.index;
    }
    return stops[stops.length - 1].index;
  };

  const fit = (scene: Scene, bounds: V3[], centre: V3): Camera => {
    const { cy, sy, cp, sp } = withTrig({ yaw: scene.yaw, pitch: scene.pitch, scale: 1, ox: 0, oy: 0 });
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const point of bounds) {
      const x = point[0] - centre[0];
      const y = point[1] - centre[1];
      const z = point[2] - centre[2];
      const px = x * cy - y * sy;
      const py = (x * sy + y * cy) * sp + z * cp;
      minX = Math.min(minX, px);
      maxX = Math.max(maxX, px);
      minY = Math.min(minY, py);
      maxY = Math.max(maxY, py);
    }
    const [bx, by, bw, bh] = env.small ? scene.boxSmall : scene.box;
    const scale = Math.min((bw * width) / (maxX - minX), (bh * height) / (maxY - minY));
    return {
      yaw: scene.yaw,
      pitch: scene.pitch,
      scale,
      ox: bx * width - ((minX + maxX) / 2) * scale,
      oy: by * height + ((minY + maxY) / 2) * scale,
    };
  };

  const rgba = (color: Rgba, opacity: number) =>
    `rgba(${color[0] | 0},${color[1] | 0},${color[2] | 0},${(color[3] * opacity).toFixed(3)})`;

  const tint = (accent: number, alert: number, opacity: number) => {
    const { line, accent: green, alert: pink } = palette;
    const channel = (i: number) => lerp(lerp(line[i], green[i], accent), pink[i], alert) | 0;
    return `rgba(${channel(0)},${channel(1)},${channel(2)},${opacity.toFixed(3)})`;
  };

  const updateLight = (scene: Scene, dt: number, now: number) => {
    if (scene.light !== pendingLight) {
      pendingLight = scene.light;
      pendingFor = 0;
    }
    pendingFor += dt;
    // A espera evita piscar a página quando alguém rola rápido por várias cenas
    if (pendingLight !== light && pendingFor > LIGHT_DELAY) {
      light = pendingLight;
      root.dataset.light = light;
      paletteUntil = now + 700;
    }
    if (now < paletteUntil) {
      palette = readPalette();
      themeColor?.setAttribute('content', rgba(palette.bg, 1));
      signature = '';
    }
  };

  const paramsOf = (from: Scene, to: Scene, t: number) => {
    const result = { ...ZERO };
    for (const key of PARAM_KEYS) result[key] = lerp(from.params?.[key] ?? 0, to.params?.[key] ?? 0, t);
    return result;
  };

  const write = (id: ShapeId, buffer: SegmentBuffer, params: Params, extras: Extras, presence: number) => {
    const { shape, slots, spares } = prepare(id);
    const writer = new SegmentWriter(buffer, slots, spares);
    shape.draw(writer, params, env, extras, presence);
    writer.finish();
  };

  /** Cena em foco na lista de skills da abertura, se a página ainda estiver no topo */
  const previewScene = (): Scene | undefined => {
    if (position > 0.02 || !stageInputs.preview) return undefined;
    const scene = scenes.find((item) => item.id === stageInputs.preview);
    return scene && { ...scene, ...PREVIEW, opacity: 1 };
  };

  const render = () => {
    const index = clamp(Math.floor(position), 0, scenes.length - 1);
    const preview = previewScene();
    const from = preview ?? scenes[index];
    const to = preview ?? scenes[Math.min(index + 1, scenes.length - 1)];
    const raw = preview ? 0 : clamp(position - index);
    const t = smooth(raw);
    const same = from.shape === to.shape;

    // Cada mudança de prévia parte do que está desenhado na tela
    const nextSource = preview?.id ?? '';
    if (nextSource !== source) {
      source = nextSource;
      held.xy.set(shown.xy);
      held.opacity.set(shown.opacity);
      held.accent.set(shown.accent);
      held.alert.set(shown.alert);
      blend = 0;
    }
    blend = reducedQuery.matches ? 1 : Math.min(1, blend + env.dt / PREVIEW_TIME);
    const settle = blend < 1 ? ramp(blend, 0.66, 1) : 1;

    const boundsA = SHAPES[from.shape].bounds(env);
    const boundsB = same ? boundsA : SHAPES[to.shape].bounds(env);
    const centreA = centreOf(boundsA);
    const centreB = same ? centreA : centreOf(boundsB);
    const cameraA = fit(from, boundsA, centreA);
    const cameraB = fit(to, boundsB, centreB);
    const camera = withTrig({
      yaw: lerp(cameraA.yaw, cameraB.yaw, t) + sway.x * 5 + Math.sin(env.time * 0.22) * 1.1,
      pitch: lerp(cameraA.pitch, cameraB.pitch, t) + sway.y * 3,
      scale: cameraA.scale * Math.pow(cameraB.scale / cameraA.scale, t),
      ox: lerp(cameraA.ox, cameraB.ox, t),
      oy: lerp(cameraA.oy, cameraB.oy, t),
    });
    env.yaw = camera.yaw * RAD;
    const visibility = lerp(from.opacity ?? 1, to.opacity ?? 1, t);

    // Ponteiro no plano do chão. Sem mouse, um ponto passeia sozinho pelo desenho.
    const idle = performance.now() - pointer.seen > 3500;
    const reach = (axis: 0 | 1) => {
      const [min, max] = spanOf(boundsA, axis);
      return (max - min) * 0.36;
    };
    let targetX = centreA[0] + reach(0) * Math.sin(env.time * 0.42);
    let targetY = centreA[1] + reach(1) * Math.sin(env.time * 0.61);
    if (!idle) {
      const gx = (pointer.x * width - camera.ox) / camera.scale;
      const gy = (camera.oy - pointer.y * height) / (camera.scale * camera.sp) + (centreA[2] * camera.cp) / camera.sp;
      targetX = gx * camera.cy + gy * camera.sy + centreA[0];
      targetY = -gx * camera.sy + gy * camera.cy + centreA[1];
    }
    env.px = approach(env.px, targetX, idle ? 2 : 7, env.dt);
    env.py = approach(env.py, targetY, idle ? 2 : 7, env.dt);

    ctx.clearRect(0, 0, width, height);
    if (visibility < 0.01) return;

    const extrasA = emptyExtras();
    const extrasB = emptyExtras();
    let buffer = bufferA;
    if (same) {
      write(from.shape, bufferA, paramsOf(from, to, t), extrasA, settle);
    } else {
      write(from.shape, bufferA, paramsOf(from, from, 0), extrasA, settle * (1 - ramp(raw, 0.02, 0.26)));
      write(to.shape, bufferB, paramsOf(to, to, 0), extrasB, ramp(raw, 0.76, 1));
      buffer = mixed;
      for (let i = 0; i < SEGMENTS; i++) {
        const delay = (i / SEGMENTS) * STAGGER;
        const k = easeInOut(clamp((raw - delay) / (1 - STAGGER)));
        const lift = Math.sin(k * Math.PI) * (0.5 + ((i * 37) % 11) * 0.16);
        const o = i * 6;
        for (let c = 0; c < 6; c++) {
          const axis = (c % 3) as 0 | 1 | 2;
          mixed.pos[o + c] =
            lerp(bufferA.pos[o + c] - centreA[axis], bufferB.pos[o + c] - centreB[axis], k) + (axis === 2 ? lift : 0);
        }
        mixed.opacity[i] = lerp(bufferA.opacity[i], bufferB.opacity[i], k);
        mixed.accent[i] = lerp(bufferA.accent[i], bufferB.accent[i], k);
        mixed.alert[i] = lerp(bufferA.alert[i], bufferB.alert[i], k);
      }
    }
    const base: V3 = same ? centreA : [0, 0, 0];

    const { cy, sy, cp, sp, scale, ox, oy } = camera;
    const project = (point: V3, centre: V3) => {
      const x = point[0] - centre[0];
      const y = point[1] - centre[1];
      const z = point[2] - centre[2];
      const depth = x * sy + y * cy;
      return { x: ox + (x * cy - y * sy) * scale, y: oy - (depth * sp + z * cp) * scale, d: depth * cp - z * sp, g: depth, z };
    };

    // Profundidade do conjunto, para apagar aos poucos o que está longe
    let near = Infinity;
    let far = -Infinity;
    for (const point of t < 0.5 ? boundsA : boundsB) {
      const { d } = project(point, t < 0.5 ? centreA : centreB);
      near = Math.min(near, d);
      far = Math.max(far, d);
    }
    const rise = (t < 0.5 ? SHAPES[from.shape] : SHAPES[to.shape]).heightOrder ?? sp;
    const fade = (depth: number) => 1 - 0.42 * clamp((depth - near) / (far - near || 1));

    type Item = { d: number; draw: () => void };
    const items: Item[] = [];
    const addFace = (face: Face, centre: V3) => {
      const points = face.points.map((p) => project(p, centre));
      const d = points.reduce((sum, p) => sum + p.g * cp - p.z * rise, 0) / points.length + (face.bias ?? 0);
      items.push({
        d,
        draw: () => {
          ctx.beginPath();
          points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
          ctx.closePath();
          ctx.fillStyle = rgba(face.fill === 'solid' ? palette.bg : palette[face.fill], face.opacity * visibility);
          ctx.fill();
        },
      });
    };
    extrasA.faces.forEach((face) => addFace(face, centreA));
    extrasB.faces.forEach((face) => addFace(face, centreB));

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const { pos, opacity, accent, alert } = buffer;
    const layered = items.length > 0;
    for (let i = 0; i < SEGMENTS; i++) {
      const o = i * 6;
      const ax = pos[o] - base[0];
      const ay = pos[o + 1] - base[1];
      const az = pos[o + 2] - base[2];
      const bx = pos[o + 3] - base[0];
      const by = pos[o + 4] - base[1];
      const bz = pos[o + 5] - base[2];
      const da = ax * sy + ay * cy;
      const db = bx * sy + by * cy;

      let x1 = ox + (ax * cy - ay * sy) * scale;
      let y1 = oy - (da * sp + az * cp) * scale;
      let x2 = ox + (bx * cy - by * sy) * scale;
      let y2 = oy - (db * sp + bz * cp) * scale;
      let alpha = opacity[i] * fade(((da + db) * cp - (az + bz) * sp) / 2) * visibility;
      let green = accent[i];
      let pink = alert[i];
      const s = i * 4;
      if (blend < 1) {
        const k = easeInOut(clamp((blend - (i / SEGMENTS) * STAGGER) / (1 - STAGGER)));
        const hop = Math.sin(k * Math.PI) * (12 + ((i * 37) % 11) * 6);
        x1 = lerp(held.xy[s], x1, k);
        y1 = lerp(held.xy[s + 1], y1, k) - hop;
        x2 = lerp(held.xy[s + 2], x2, k);
        y2 = lerp(held.xy[s + 3], y2, k) - hop;
        alpha = lerp(held.opacity[i], alpha, k);
        green = lerp(held.accent[i], green, k);
        pink = lerp(held.alert[i], pink, k);
      }
      shown.xy[s] = x1;
      shown.xy[s + 1] = y1;
      shown.xy[s + 2] = x2;
      shown.xy[s + 3] = y2;
      shown.opacity[i] = alpha;
      shown.accent[i] = green;
      shown.alert[i] = pink;
      if (alpha < 0.012) continue;

      const draw = () => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineWidth = 1.05 + Math.max(green, pink) * 0.55;
        ctx.strokeStyle = tint(green, pink, alpha);
        ctx.stroke();
      };
      if (layered) items.push({ d: ((da + db) * cp - (az + bz) * rise) / 2, draw });
      else draw();
    }
    if (layered) {
      items.sort((a, b) => b.d - a.d);
      for (const item of items) item.draw();
    }

    const roleColor = (role: Role | undefined, value: number) =>
      rgba(role === 'accent' ? palette.accent : role === 'alert' ? palette.alert : palette.line, value * visibility);

    for (const [extras, centre] of [
      [extrasA, centreA],
      [extrasB, centreB],
    ] as const) {
      for (const line of extras.lines) {
        const a = project(line.a, centre);
        const b = project(line.b, centre);
        ctx.setLineDash(line.dash ? [9, 4, 2, 4] : []);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineWidth = line.width ?? 1;
        ctx.strokeStyle = roleColor(line.role, line.opacity);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      for (const dot of extras.dots) {
        const p = project(dot.at, centre);
        ctx.beginPath();
        ctx.arc(p.x, p.y, dot.size ?? 3, 0, Math.PI * 2);
        ctx.fillStyle = roleColor(dot.role, dot.opacity);
        ctx.fill();
      }
      ctx.font = labelFont(labelSize);
      ctx.textBaseline = 'middle';
      for (const label of extras.labels) {
        if (label.opacity < 0.02) continue;
        const p = project(label.at, centre);
        const y = p.y + (label.dy ?? 0);
        ctx.textAlign = label.align ?? 'left';
        if (label.knockout) {
          const w = ctx.measureText(label.text).width + 12;
          ctx.fillStyle = rgba(palette.bg, label.opacity * visibility);
          const start = { right: w - 6, left: 6 }[label.align as string] ?? w / 2;
          ctx.fillRect(p.x - start, y - 9, w, 18);
        }
        ctx.fillStyle =
          label.role && label.role !== 'line'
            ? roleColor(label.role, label.opacity)
            : rgba(palette.fg, label.opacity * visibility * 0.86);
        ctx.fillText(label.text, p.x, y);
      }
    }
  };

  const frame = (now: number) => {
    frameId = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const reduced = reducedQuery.matches;
    const target = locate();
    env.layer = stageInputs.layer;
    env.pods = stageInputs.pods;

    if (reduced) {
      position = Math.round(target);
      env.dt = 1;
    } else {
      // Em saltos longos (menu, tecla End) só a última transformação é mostrada
      if (Math.abs(target - position) > 1.4) position = target - Math.sign(target - position) * 1.4;
      position = approach(position, target, 6.5, dt);
      if (Math.abs(position - target) < 0.0006) position = target;
      env.time += dt;
      env.dt = dt;
      const idle = now - pointer.seen > 3500;
      sway.x = approach(sway.x, idle ? 0 : pointer.x - 0.5, 3, dt);
      sway.y = approach(sway.y, idle ? 0 : pointer.y - 0.5, 3, dt);
    }

    const index = clamp(Math.floor(position), 0, scenes.length - 1);
    const next = Math.min(index + 1, scenes.length - 1);
    const current = scenes[position - index < 0.5 ? index : next];
    updateLight(current, dt, now);
    publishStage(current.id);

    if (reduced) {
      const key = [position, light, width, height, env.layer, stageInputs.preview, env.events.length, ...env.pods].join('|');
      if (key === signature) return;
      signature = key;
    }
    render();
  };

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX / width;
    pointer.y = event.clientY / height;
    pointer.seen = performance.now();
  };

  resize();
  position = locate();
  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.fonts?.load(labelFont(12)).then(() => {
    signature = '';
  });
  frameId = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(frameId);
    observer.disconnect();
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointer);
  };
};
