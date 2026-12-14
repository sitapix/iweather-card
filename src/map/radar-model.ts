import { PRECIPITATION, RADAR } from './field.ts';
import { GL_ZOOM_OFFSET, radarReadings } from './gl.ts';
import { radarTemplate } from './radar-forecast.ts';
import {
  AHEAD,
  FORECAST_LABEL_STEP,
  FRAME_TIME,
  NOW_HOLD,
  RADAR_LABEL_STEP,
  RADAR_STEP,
  radarWhen,
} from './radar-preview.ts';
import { RainLayer } from './rain-gl.ts';
import { rainSlot, TILE_SIZE, tilePoint, type RadarFrame, type ScalarField } from './sources.ts';
import { type MapCentre, viewBounds } from './wind.ts';

export interface HourFrame {
  time: number;
  field: ScalarField;
}
export interface TilePreview {
  update(): void;
  stop(): void;
  setHours?(hours: HourFrame[]): boolean;
}

// The same precipitation layer as the open map. The tile has a fixed camera and already has
// its ground and labels, so only the precipitation needs to draw on each animation frame.
export function modelPreview(
  still: HTMLCanvasElement,
  view: MapCentre & { width: number; height: number; pixelRatio: number },
  source: { radar: RadarFrame[] } | { hours: HourFrame[] },
  active: () => boolean,
  label: HTMLElement | null,
  fallback: (hours: HourFrame[]) => TilePreview,
): TilePreview {
  const canvas = document.createElement('canvas'),
    { width, height, zoom, latitude, longitude, pixelRatio } = view;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  let hours = 'hours' in source ? source.hours : [];
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false });
  if (!gl) return fallback(hours);
  canvas.className = still.className;
  canvas.dataset['frame'] = still.dataset['frame'] ?? '';
  canvas.toggleAttribute('data-on', true);
  canvas.style.filter = 'none';
  canvas.style.transition = 'none';
  // The fallback uses a scaled grid of map tiles. The shader draws directly at screen size.
  const tiles = still.closest('.map-tiles') ?? still;
  tiles.replaceWith(canvas);

  // World pixels to clip space, with the centre at (0, 0) and north up.
  const centre = tilePoint(latitude, longitude, zoom),
    bounds = viewBounds(view, width, height),
    sx = 2 / width,
    sy = -(2 / height),
    input = {
      modelViewProjectionMatrix: [
        sx,
        0,
        0,
        0,
        0,
        sy,
        0,
        0,
        0,
        0,
        1,
        0,
        -centre.x * TILE_SIZE * sx,
        -centre.y * TILE_SIZE * sy,
        0,
        1,
      ],
    },
    grid = 'hours' in source,
    step = grid ? FORECAST_LABEL_STEP : RADAR_STEP,
    labelStep = grid ? FORECAST_LABEL_STEP : RADAR_LABEL_STEP,
    coverage = canvas.closest('.map-pan')?.querySelector<HTMLElement>('.map-coverage'),
    timeline = { times: (grid ? hours : source.radar).map(frame => frame.time), slot: 0 };
  let pending = 0,
    began: number | undefined,
    stopped = false,
    loaded = false,
    alternate: TilePreview | undefined;
  const request = () => {
    if (!pending && !stopped) pending = requestAnimationFrame(draw);
  };
  const layer = new RainLayer(
    'tile-radar',
    {
      getCanvas: () => canvas,
      getZoom: () => zoom - GL_ZOOM_OFFSET,
      getCenter: () => ({ lat: latitude, lng: longitude }),
      getBounds: () => ({
        getNorth: () => bounds.north,
        getSouth: () => bounds.south,
        getWest: () => bounds.west,
        getEast: () => bounds.east,
      }),
      triggerRepaint: request,
    },
    async (url, signal) => {
      try {
        return await radarReadings(url, signal);
      } catch {
        if (!signal.aborted) fail();
        return null;
      }
    },
  );
  function release() {
    stopped = true;
    cancelAnimationFrame(pending);
    canvas.removeEventListener('webglcontextlost', fail);
    layer.onRemove();
    if (gl && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  function fail() {
    if (stopped) return;
    release();
    canvas.replaceWith(tiles);
    if (coverage) coverage.hidden = false;
    alternate = fallback(hours);
  }
  function draw(clock: number) {
    if (stopped || !gl) return;
    if (!loaded) {
      if (!layer.prerender(gl)) {
        fail();
        return;
      }
      // The camera is fixed. Once the textures are complete, only the playhead changes.
      loaded = layer.loaded();
    }
    // Short forecasts start at now, including the irregular join from radar to model.
    // Hourly forecasts start with the current hour, as in the canvas fallback.
    const now = Date.now(),
      start = grid ? (timeline.times[0] ?? now) : now,
      last = timeline.times.at(-1) ?? start,
      end = grid ? last : Math.min(last, now + AHEAD),
      playing = loaded && active() && end > start;
    if (!playing) began = undefined;
    else if (began === undefined || clock - began >= NOW_HOLD + ((end - start) * FRAME_TIME) / step) began = clock;
    const elapsed = began === undefined ? 0 : Math.max(0, clock - began - NOW_HOLD),
      time = start + (elapsed * step) / FRAME_TIME,
      at = playing ? rainSlot(timeline, time) : 0,
      forecast = grid || Math.round(at) > 0;
    layer.showAt(at);
    if (coverage && coverage.hidden !== forecast) coverage.hidden = forecast;
    gl.clear(gl.COLOR_BUFFER_BIT);
    layer.render(gl, input);
    const when = radarWhen(time, now, labelStep);
    if (label && label.textContent !== when) label.textContent = when;
    pending = 0;
    if (playing) request();
  }
  // Hours arrive progressively. Keep the camera, canvas and playhead as the run fills in.
  function setHours(next: HourFrame[]) {
    if (!grid || stopped || next.length < 2) return false;
    if (timeline.times[0] !== next[0]?.time) began = undefined;
    hours = next;
    timeline.times = hours.map(frame => frame.time);
    loaded = false;
    layer.showGrid(
      hours.map(frame => frame.field),
      PRECIPITATION,
    );
    return true;
  }
  canvas.addEventListener('webglcontextlost', fail);
  if (grid) setHours(hours);
  else layer.showRadar(source.radar.map(radarTemplate), RADAR, 1);
  layer.play(true);
  return {
    setHours,
    update() {
      if (alternate) alternate.update();
      else {
        if (!active()) {
          began = undefined;
          if (label) label.textContent = radarWhen(0, 0, labelStep);
        }
        request();
      }
    },
    stop() {
      if (alternate) alternate.stop();
      else if (!stopped) release();
    },
  };
}
