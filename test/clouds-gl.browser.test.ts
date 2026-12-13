import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { CloudAtlas } from '../src/sky/cloud-decks.ts';
import { cloudIsBlanket } from '../src/sky/clouds.ts';
import { type CloudDraw, CloudPainter, cloudPainter, resetCloudPainter } from '../src/sky/clouds-gl.ts';
import { WeatherScene } from '../src/sky/scene.ts';
import { skyGl } from '../src/sky/sky-gl.ts';
import { context2d } from '../src/lib/canvas.ts';
import { CLOUD_MAPS } from './cloud-maps.ts';

// The sky's shared context, as it is, apart from where a test says there is none to be had.
vi.mock('../src/sky/sky-gl.ts', { spy: true });

// The sky as the full page draws it, as in sky.browser.test.ts.
const WIDTH = 1310,
  HEIGHT = 1355,
  RATIO = 1.6;
const OVERCAST = { condition: 'cloudy', night: true, elevation: -60, cloudCover: 100 };
const PHASE = 225000;

const sky = (inputs: Parameters<WeatherScene['prepare']>[0]) => {
  const scene = new WeatherScene(document.createElement('canvas'));
  scene.prepare(inputs);
  return scene;
};
// Paints until the GPU painter can draw, or the clouds have gone to the 2D drawing.
async function drawn(scene: WeatherScene, atlas: CloudAtlas) {
  scene.paint(WIDTH, HEIGHT, RATIO, PHASE);
  await atlas.ready;
  scene.paint(WIDTH, HEIGHT, RATIO, PHASE);
}
// The open sky either side of the hero text: its mean and spread of green.
function tone(scene: WeatherScene) {
  const { canvas } = scene;
  if (!canvas) throw new Error('The scene has no canvas.');
  const values: number[] = [];
  for (const left of [40, 1400]) {
    const { data } = context2d(canvas).getImageData(left, 170, 600, 330);
    for (let i = 1; i < data.length; i += 4) values.push(data[i] ?? 0);
  }
  const mean = values.reduce((a, b) => a + b, 0) / values.length,
    spread = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
  return { mean, spread };
}

// The test browser's GPU is emulated in software, which the card leaves to the 2D drawing.
beforeEach(() => {
  CloudPainter.software = true;
});
afterEach(() => {
  CloudPainter.software = false;
  resetCloudPainter();
  vi.restoreAllMocks();
  WeatherScene.atlas = undefined;
  WeatherScene.gpuClouds = true;
});

test('the GPU draws an overcast in the tone the 2D drawing gives it', async () => {
  WeatherScene.gpuClouds = false;
  const atlas = new CloudAtlas(CLOUD_MAPS);
  WeatherScene.atlas = atlas;
  vi.spyOn(Math, 'random').mockReturnValue(0.375);
  const flat = sky(OVERCAST);
  await drawn(flat, atlas);
  const before = tone(flat);
  WeatherScene.gpuClouds = true;
  const scene = sky(OVERCAST);
  scene.paint(WIDTH, HEIGHT, RATIO, PHASE);
  for (let tries = 0; tries < 200 && !scene.painter(); tries++) await new Promise(resolve => setTimeout(resolve, 25));
  expect(scene.painter()).not.toBeNull();
  scene.paint(WIDTH, HEIGHT, RATIO, PHASE);
  const after = tone(scene);
  expect(Math.abs(after.mean - before.mean)).toBeLessThan(3);
  expect(Math.abs(after.spread - before.spread)).toBeLessThan(3);
  // Once the GPU has its own copy, the 2D maps are let go.
  expect(atlas.loaded).toBe(false);
});

test('the blanket repeats one oriented image and preserves its aspect as it drifts', async () => {
  const atlas = new CloudAtlas(CLOUD_MAPS, { now: false });
  WeatherScene.atlas = atlas;
  const scene = sky({ condition: 'cloudy', night: false, elevation: 30, cloudCover: 100 });
  await drawn(scene, atlas);
  expect(scene.painter()).not.toBeNull();
  const paint = vi.spyOn(CloudPainter.prototype, 'paint');
  for (const phase of [1234, 3456, 8888]) scene.paint(WIDTH, HEIGHT, RATIO, phase);
  const lids = paint.mock.calls
    .filter(([target, , css]) => target.canvas === scene.canvas && !css)
    .map(([, draws]) => draws.filter(draw => cloudIsBlanket(draw.sprite)));
  expect(lids).toHaveLength(3);
  for (const copies of lids) {
    expect(copies.length).toBeGreaterThan(0);
    for (const [index, { x, width }] of copies.entries()) {
      expect(x + width).toBeGreaterThan(0);
      expect(x).toBeLessThan(WIDTH);
      expect(copies[index]?.flip).toBe(false);
      expect(copies[index]?.sprite).toBe(copies[0]?.sprite);
      const next = copies[index + 1];
      if (next) expect(next.x).toBeCloseTo(x + width, 6);
    }
  }
});

test('daylight decks go straight to the high-density sky and reuse its sunlit background', async () => {
  const atlas = new CloudAtlas(CLOUD_MAPS, { now: false });
  WeatherScene.atlas = atlas;
  const day = { condition: 'partlycloudy', cloudCover: 45, elevation: 52, solarHour: 13 },
    scene = sky(day);
  await drawn(scene, atlas);
  expect(scene.painter()).not.toBeNull();
  const paint = vi.spyOn(CloudPainter.prototype, 'paint'),
    bands = vi.spyOn(scene, 'bands'),
    layer = vi.spyOn(scene, 'cloudCanvas');
  scene.paint(WIDTH, HEIGHT, RATIO, PHASE + 100);
  expect(paint).toHaveBeenCalledOnce();
  const [call] = paint.mock.calls;
  expect(call?.[0].canvas).toBe(scene.canvas);
  expect(call?.[2]).toEqual({ width: WIDTH, height: HEIGHT });
  expect(layer).not.toHaveBeenCalled();
  expect(bands).not.toHaveBeenCalled();

  // Resizing and a new daylight gradient each need a fresh background.
  scene.paint(WIDTH / 2, HEIGHT, RATIO, PHASE + 200);
  expect(bands).toHaveBeenCalledOnce();
  scene.prepare({ ...day, elevation: 12 });
  scene.paint(WIDTH / 2, HEIGHT, RATIO, PHASE + 300);
  expect(bands).toHaveBeenCalledTimes(2);
  scene.paint(WIDTH / 2, HEIGHT, RATIO, PHASE + 400);
  expect(bands).toHaveBeenCalledTimes(2);
});

test('repeated cloud copies share uniform values only within a paint', async () => {
  const atlas = new CloudAtlas(CLOUD_MAPS, { now: false });
  cloudPainter(atlas);
  await atlas.ready;
  const painter = cloudPainter(atlas),
    gl = painter?.canvas.getContext('webgl2');
  if (!painter || !gl) throw new Error('Missing cloud painter');
  const target = context2d(document.createElement('canvas')),
    scalar = vi.spyOn(gl, 'uniform1f'),
    rect = vi.spyOn(gl, 'uniform4f'),
    draw = vi.spyOn(gl, 'drawArrays'),
    cloud: CloudDraw = {
      x: 0,
      y: 0,
      width: 64,
      height: 32,
      sprite: 0,
      flip: false,
      light: [1, 2, -3],
      sun: [200, 210, 220, 1],
      ambient: [20, 30, 40, 0.4],
      alpha: 1,
    };
  painter.paint(target, [cloud, { ...cloud, x: 64 }, { ...cloud, x: 128, alpha: 0.5, soft: 0.125 }]);
  expect(draw).toHaveBeenCalledTimes(3);
  // Three placements and one atlas rectangle. Only alpha and softness change on the last copy.
  expect(rect).toHaveBeenCalledTimes(4);
  expect(scalar.mock.calls.map(([, value]) => value)).toEqual([0, 1, 0, 1, 0, 0.5, 3]);
  scalar.mockClear();
  rect.mockClear();
  painter.paint(target, [cloud]);
  expect(rect).toHaveBeenCalledTimes(2);
  expect(scalar).toHaveBeenCalledTimes(5);
});

test('disposing a painter during its first decode frees its texture and prevents later draws', async () => {
  const painter = new CloudPainter(new CloudAtlas(CLOUD_MAPS, { now: false })),
    gl = painter.canvas.getContext('webgl2');
  if (!gl) throw new Error('Missing cloud context');
  const release = vi.spyOn(gl, 'deleteTexture'),
    upload = vi.spyOn(gl, 'texSubImage3D');
  painter.dispose();
  await expect(painter.ready).resolves.toBe(false);
  expect(painter.drawing).toBe(false);
  expect(release).toHaveBeenCalledOnce();
  expect(upload).not.toHaveBeenCalled();
});

test('without WebGL2 the clouds go to the 2D drawing', async () => {
  const atlas = new CloudAtlas(CLOUD_MAPS, { now: false });
  WeatherScene.atlas = atlas;
  // The painter draws in the sky's shared context, and there is none.
  vi.mocked(skyGl).mockReturnValue(null);
  expect(cloudPainter(atlas)).toBeNull();
  await vi.waitFor(() => expect(atlas.loaded).toBe(true));
  expect(cloudPainter(atlas)).toBeNull();
  vi.mocked(skyGl).mockReset();
});

test('a GPU that loses its context leaves the clouds drawn, by the 2D drawing or a painter made afresh', async () => {
  const atlas = new CloudAtlas(CLOUD_MAPS, { now: false });
  WeatherScene.atlas = atlas;
  const scene = sky(OVERCAST);
  await drawn(scene, atlas);
  const painter = scene.painter();
  expect(painter).not.toBeNull();
  painter?.canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
  // The 2D maps are asked for again at once, and let go if a new painter is ready before they come.
  const recovered = () => atlas.loaded || (scene.painter() !== null && scene.painter() !== painter);
  for (let tries = 0; tries < 200 && !recovered(); tries++) {
    scene.paint(WIDTH, HEIGHT, RATIO, PHASE);
    await new Promise(resolve => setTimeout(resolve, 25));
  }
  expect(recovered()).toBe(true);
});

test('as the page scrolls over the sky, each cloud layer rises by its own share of it, the front most', async () => {
  const atlas = new CloudAtlas(CLOUD_MAPS, { now: false });
  WeatherScene.atlas = atlas;
  // A sky with clouds on every deck.
  const scene = sky({ condition: 'partlycloudy', night: false, elevation: 40, cloudCover: 50 }),
    scroll = 300;
  await drawn(scene, atlas);
  expect(scene.painter()).not.toBeNull();
  const paint = vi.spyOn(CloudPainter.prototype, 'paint'),
    heights = (offset: number) => {
      paint.mockClear();
      scene.paint(WIDTH, HEIGHT, RATIO, PHASE, { scroll: offset });
      return paint.mock.calls.flatMap(([, draws]) => draws.map(draw => draw.y));
    };
  const still = heights(0),
    scrolled = heights(scroll),
    lifts = still.map((y, i) => Math.round((y - (scrolled[i] ?? y)) * 100) / 100);
  expect(scrolled.length).toBe(still.length);
  for (const lift of lifts) {
    expect(lift).toBeGreaterThanOrEqual(scroll * 0.03 - 0.01);
    expect(lift).toBeLessThanOrEqual(scroll * 0.12 + 0.01);
  }
  // Layers at different depths move by different amounts.
  expect(new Set(lifts).size).toBeGreaterThan(1);
});
