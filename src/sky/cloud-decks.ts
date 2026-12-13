import { toned } from './tone.ts';
import { type SpriteRect, cloudSlots, cloudAtlasWidth, cloudAtlasHeight, spriteRect, spriteSource } from './clouds.ts';
import type { CloudArt, CloudFamily, Range } from './presets-data.ts';
import { context2d, hash } from '../lib/canvas.ts';

// Clouds are particles on four decks, back to front. Each preset deck is [family,
// count, scale range, height, velocity range] in scene units: the camera sees a
// frame about 48 units tall, centred on height 0, so a deck at height 23 sits at
// the top of the sky. Clouds here keep those proportions on any card.
export const FRAME = 48;
// Past this many times as wide as tall, a card stops zooming into the frame (see frameUnit).
const WIDEST = 2.5;
// Pixels per scene unit on a card `width` × `height`. The frame is square and spans the
// card's longer side, centred: a tall card crops its sides, a wide one its top and bottom,
// so on a wide card the highest clouds are cut off above and the rest rise and grow with
// the width. A strip wider than WIDEST keeps that zoom, so it still shows the decks' middle.
// Sizes and places share it.
export const frameUnit = (width: number, height: number): number =>
  Math.max(height, Math.min(width, height * WIDEST)) / FRAME;
// Where height `y` of the frame (a share of it, 0 at the top) falls on a card `height` tall.
export const frameY = (y: number, height: number, unit: number): number => height / 2 + (y - 0.5) * FRAME * unit;
export const DECK_COUNT = 4;
export type CloudDeck = readonly [
  family: CloudFamily,
  count: number,
  scale: Range,
  height: number,
  velocity: Range,
  emitter?: readonly [number, number, number],
  art?: CloudArt,
  offsetZ?: number,
  seed?: number,
  useLighting?: boolean,
  variants?: number,
];
export interface DeckCloud {
  family: CloudFamily;
  sprite: number;
  x: number;
  y: number;
  z: number;
  extent: number;
  scale: number;
  speed: number;
  // A smaller cloud of the sky's, which stands farther off and shows less of its surface.
  far?: boolean;
}
export type Tint = readonly [red: number, green: number, blue: number, intensity: number];
export type Direction = readonly [x: number, y: number, z: number];
const SLOTS = 6;
const CENTERS = [
  [20, -100],
  [15, -50],
  [10, 0],
  [1.5, 50],
] as const;
const FAMILY_ART: Record<CloudFamily, CloudArt> = {
  altostratus: 'Altostratus_SingleL',
  cirrostratus: 'Cirrostratus_SingleL',
  cirrus: 'Cirrus_SingleL',
  cumulus: 'Cumulus_SingleL',
  nimbus: 'Nimbostratus_SingleL',
  stratus: 'Stratus_SingleL',
  wispy: 'Wispy_Single',
};
// The small clouds in a deck of heaps: their size and how far below their neighbour they lie, as
// shares of a cloud's size there, and how far from the middle of a gap they wander, in gaps.
// The heaps a sky sets small and low are its far ones.
const FAR_ART: CloudArt = 'Cumulus_SingleM';
const SMALL = { scale: [0.1, 0.18], drop: [0.05, 0.3], wander: 0.6 } as const;
const lerp = ([lo, hi]: Range, t: number) => lo + (hi - lo) * t;

function variation(id: number, add: number): number {
  const h = (Math.imul(id, 0x2c9277b5) + add) >>> 0,
    mixed = Math.imul((h >>> ((h >>> 28) + 4)) ^ h, 0x108ef2d9);
  return (((mixed >>> 31) ^ (mixed >>> 9)) & 0x7fffff) / 0x800000;
}
export function cloudPicks(art: CloudArt, variants: number | undefined, count: number, seed: number): number[] {
  const pool = cloudSlots(art).slice(0, variants),
    picks: number[] = [];
  let draw = 0;
  while (picks.length < count && pool.length) {
    const batch = [...pool];
    for (let i = 0; i < batch.length && picks.length < count; i++) {
      const j = Math.min(batch.length - 1, i + Math.floor(hash(seed, ++draw) * (batch.length - i)));
      const picked = batch[j] ?? 0;
      batch[j] = batch[i] ?? picked;
      picks.push(picked);
    }
  }
  return picks;
}
export function deckClouds(decks: readonly (CloudDeck | null)[], artworkSeed = 1): (DeckCloud[] | null)[] {
  return decks.map((deck, index) => {
    if (!deck) return null;
    const [
      family,
      count,
      scale,
      height,
      velocity,
      [extent, spreadY, spreadZ] = [24, 4, 0],
      art = FAMILY_ART[family],
      offsetZ = 0,
      particleSeed = 0,
      ,
      variants,
    ] = deck;
    const [centerY, centerZ] = CENTERS[index] ?? [0, 0],
      sprites = cloudPicks(art, variants, Math.min(count, SLOTS), artworkSeed + index),
      bin = count ? (2 * extent) / count : 0,
      clouds: DeckCloud[] = [];
    for (let slot = 0; slot < SLOTS; slot++) {
      const particles = Math.floor(count / SLOTS) + (slot < count % SLOTS ? 1 : 0);
      for (let n = 0; n < particles; n++) {
        const id = clouds.length,
          key = id + particleSeed,
          u = variation(key, 0x0c988061),
          jitter = variation(key, 0xf6e3a528),
          // The two middle emitters set a uniform random size before their init graph
          // captures it. The outer emitters capture the particle's default size of one.
          // This seeded draw represents the emitter's separate random stream.
          initialScale = index === 1 || index === 2 ? hash(key, 31) : 1;
        clouds.push({
          family,
          sprite: sprites[slot] ?? 0,
          extent,
          x: -extent + (id + 0.5 + 0.5 * jitter) * bin,
          y: centerY + height + (hash(key, 23) - 0.5) * spreadY,
          z: centerZ + offsetZ + (hash(key, 29) - 0.5) * spreadZ,
          scale: initialScale * lerp(scale, u),
          speed: lerp(velocity, u),
          far: art === FAR_ART,
        });
      }
    }
    // Small clouds adrift in the gaps of a deck of heaps, one after each cloud of it: a share of
    // its size, a little below it, drifting at its pace.
    if (family === 'cumulus')
      for (let n = 0; n < count; n++) {
        const key = n + particleSeed,
          size = lerp(scale, hash(key, 41)),
          beside = clouds[n];
        clouds.push({
          family,
          sprite: sprites[(n + 1) % Math.max(1, sprites.length)] ?? 0,
          extent,
          x: -extent + (n + 1 + (hash(key, 43) - 0.5) * SMALL.wander) * bin,
          y: (beside?.y ?? centerY + height) - size * lerp(SMALL.drop, hash(key, 47)),
          z: centerZ + offsetZ + (hash(key, 29) - 0.5) * spreadZ,
          scale: size * lerp(SMALL.scale, hash(key, 53)),
          speed: lerp(velocity, hash(key, 59)),
          far: true,
        });
      }
    return clouds;
  });
}
// The share of a deck's half-width, at each end, over which a cloud fades.
const EDGE = 0.075;
// Where a cloud is across its deck, and how much of it shows: it fades at the deck's ends and comes
// round again. A card that sees farther to each side than the deck runs (`reach`, in scene units
// from the middle) has the deck spread until the fading starts at its edges, each cloud as far
// along the deck as before.
export function cloudPosition(cloud: DeckCloud, seconds: number, reach = 0): [x: number, fade: number] {
  if (cloud.extent <= 0) return [0, 0];
  const extent = Math.max(cloud.extent, reach / (1 - EDGE)),
    track = (cloud.x * extent) / cloud.extent - seconds * cloud.speed,
    span = 2 * extent;
  const x = track >= -extent && track <= extent ? track : ((((track + extent) % span) + span) % span) - extent;
  return [x, Math.min(1, (extent - Math.abs(x)) / (EDGE * extent))];
}

// An image decoded off the main thread: the browser decodes a Blob's bytes in the
// background, where drawing an <img> into a canvas, or making a bitmap of one, decoded
// the atlas on the main thread, some 50 ms as the card loaded.
export async function decode(url: string): Promise<ImageBitmap> {
  return createImageBitmap(await (await fetch(url)).blob());
}
// The 2D drawing takes the maps at this share of their baked size: the GPU's copy takes a byte a
// pixel, and a decoded image four, so at full size the 2D atlas would take four times as much.
export const FALLBACK_SCALE = 0.5;
const MAPS = 7,
  COVERAGE = 6;
interface Planes {
  maps: readonly Uint8ClampedArray[];
  width: number;
}
const scaled = ({ left, top, width, height }: SpriteRect): SpriteRect => ({
  left: Math.round(left * FALLBACK_SCALE),
  top: Math.round(top * FALLBACK_SCALE),
  width: Math.max(1, Math.round((left + width) * FALLBACK_SCALE) - Math.round(left * FALLBACK_SCALE)),
  height: Math.max(1, Math.round((top + height) * FALLBACK_SCALE) - Math.round(top * FALLBACK_SCALE)),
});
function unitLight(light: Direction, flip: boolean): Direction {
  const [x, y, z] = light,
    length = Math.hypot(x, y, z) || 1;
  return [(flip ? -x : x) / length, y / length, z / length];
}
export function lightWeights(light: Direction, flip = false): [plus: number[], minus: number[]] {
  const along = unitLight(light, flip);
  return [along.map(v => Math.max(v, 0) ** 2), along.map(v => Math.max(-v, 0) ** 2)];
}
const weighted = ([red, green, blue, strength]: Tint) => [red * strength, green * strength, blue * strength] as const;
// The same signed-axis response and ambient term serve GPU and cached 2D drawing.
export class CloudAtlas {
  // Lit sprites kept, most recently used last. A sky draws from a few dozen; the
  // card raises the limit when many skies animate at once, or they evict each other.
  cache = new Map<string, HTMLCanvasElement>();
  limit = 160;
  readonly urls: readonly string[];
  private planes: Planes | null = null;
  private released = true;
  private settle: ((drawable: boolean) => void) | undefined;
  ready = this.wait();
  private wait(): Promise<boolean> {
    return new Promise(resolve => {
      this.settle = resolve;
    });
  }
  // `now` decodes the maps for the 2D drawing at once; without it they wait for restore().
  constructor(urls: readonly string[], { now = true } = {}) {
    this.urls = urls;
    if (now) this.restore();
  }
  private async load(ready: Promise<boolean>): Promise<boolean> {
    if (typeof createImageBitmap === 'undefined' || this.urls.length !== MAPS) return false;
    let source: HTMLCanvasElement | undefined;
    try {
      source = document.createElement('canvas');
      const width = Math.round(cloudAtlasWidth() * FALLBACK_SCALE),
        height = Math.round(cloudAtlasHeight() * FALLBACK_SCALE),
        maps: Uint8ClampedArray[] = [];
      source.width = width;
      source.height = height;
      const read = context2d(source, { willReadFrequently: true });
      for (const url of this.urls) {
        const map = await decode(url);
        try {
          // The GPU may already have recovered, even lost its context again, during this decode.
          if (this.released || ready !== this.ready) return false;
          read.clearRect(0, 0, width, height);
          read.drawImage(map, 0, 0, width, height);
        } finally {
          map.close();
        }
        const pixels = read.getImageData(0, 0, width, height).data,
          values = new Uint8ClampedArray(width * height);
        for (let i = 0; i < values.length; i++) values[i] = pixels[i * 4] ?? 0;
        maps.push(values);
      }
      this.planes = { maps, width };
      return true;
    } catch {
      return false;
    } finally {
      if (source) source.width = source.height = 0;
    }
  }
  get loaded() {
    return Boolean(this.planes);
  }
  // A recovering GPU can finish before the fallback. Wake still cards immediately.
  drawable() {
    this.planes = null;
    this.released = true;
    this.cache.clear();
    this.finish(true);
  }
  private finish(ok: boolean) {
    this.settle?.(ok);
    this.settle = undefined;
  }
  // Decodes the maps for the 2D drawing, when the GPU can't take them or loses them.
  restore() {
    if (!this.released) return;
    this.released = false;
    // Keep the initial promise for cards already waiting on the first draw.
    if (!this.settle) this.ready = this.wait();
    const ready = this.ready;
    void this.load(ready).then(ok => {
      if (ready === this.ready) this.finish(ok);
    });
  }
  lit(
    sprite: number,
    flip: boolean,
    light: Direction,
    sun: Tint,
    ambient: Tint,
    fill: Tint = [0, 0, 0, 0],
    opacity = 1,
    tone = 0,
  ): HTMLCanvasElement | null {
    const planes = this.planes;
    if (!planes) return null;
    const key = JSON.stringify([spriteSource(sprite), flip, light, sun, ambient, fill, opacity, tone]),
      cached = this.cache.get(key);
    if (cached) {
      this.cache.delete(key);
      this.cache.set(key, cached);
      return cached;
    }
    // Each axis contributes from just one side. Pick those three maps once per light,
    // keeping x, y, z in order so the result rounds to the same byte.
    const [dx, dy, dz] = unitLight(light, flip),
      wx = dx * dx,
      wy = dy * dy,
      wz = dz * dz,
      { maps } = planes,
      sx = maps[dx < 0 ? 1 : 0],
      sy = maps[dy < 0 ? 3 : 2],
      sz = maps[dz < 0 ? 5 : 4],
      fx = maps[dx < 0 ? 0 : 1],
      fy = maps[dy < 0 ? 2 : 3],
      fz = maps[dz < 0 ? 4 : 5],
      mask = maps[COVERAGE],
      [sr, sg, sb] = weighted(sun),
      [fr, fg, fb] = weighted(fill),
      [ar, ag, ab] = weighted(ambient),
      shade = (level: number) => toned(level / 255 / opacity, tone) * 255,
      solid = sun[3] || fill[3] ? null : ([shade(ar), shade(ag), shade(ab)] as const),
      alpha = Math.min(1, Math.max(0, opacity)),
      rect = scaled(spriteRect(sprite)),
      canvas = document.createElement('canvas');
    if (!sx || !sy || !sz || !fx || !fy || !fz || !mask) return null;
    canvas.width = rect.width;
    canvas.height = rect.height;
    const output = context2d(canvas),
      image = output.createImageData(rect.width, rect.height);
    for (let y = 0; y < rect.height; y++) {
      const row = (rect.top + y) * planes.width + rect.left;
      for (let x = 0; x < rect.width; x++) {
        const at = row + (flip ? rect.width - 1 - x : x),
          coverage = (mask[at] ?? 0) / 255,
          pixel = (y * rect.width + x) * 4;
        // Let the byte conversion round faint coverage before doing the lighting work.
        image.data[pixel + 3] = coverage * alpha * 255;
        if (image.data[pixel + 3] === 0) continue;
        if (solid) {
          image.data[pixel] = solid[0];
          image.data[pixel + 1] = solid[1];
          image.data[pixel + 2] = solid[2];
          continue;
        }
        const direct = sun[3]
            ? ((sx[at] ?? 0) / 255) * wx + ((sy[at] ?? 0) / 255) * wy + ((sz[at] ?? 0) / 255) * wz
            : 0,
          opposite = fill[3] ? ((fx[at] ?? 0) / 255) * wx + ((fy[at] ?? 0) / 255) * wy + ((fz[at] ?? 0) / 255) * wz : 0;
        image.data[pixel] = shade(sr * direct + fr * opposite + ar);
        image.data[pixel + 1] = shade(sg * direct + fg * opposite + ag);
        image.data[pixel + 2] = shade(sb * direct + fb * opposite + ab);
      }
    }
    output.putImageData(image, 0, 0);
    this.cache.set(key, canvas);
    while (this.cache.size > this.limit) {
      const oldest = this.cache.keys().next();
      if (oldest.done) break;
      this.cache.delete(oldest.value);
    }
    return canvas;
  }
}
