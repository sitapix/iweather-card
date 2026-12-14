import { HOUR, MINUTE, SECOND } from '../lib/time.ts';
import { say, sayCount } from '../weather/words.ts';
import type { Drift } from './radar-drift.ts';

// The small map's precipitation plays by itself, from now on and never before it: the radar's next
// fifty minutes while precipitation is falling or due within the hour, or else the forecast's hours
// (see the map's views).
// A playhead runs through their times, holding at the start for NOW_HOLD, then crossing one gap
// between pictures every FRAME_TIME, and round again. Only distinct forecasts need a blend.
export const FRAME_TIME = SECOND / 2,
  NOW_HOLD = SECOND / 2,
  RADAR_STEP = 10 * MINUTE,
  AHEAD = 50 * MINUTE;
const TICK = SECOND / 30;
// The corner says where the playhead is from now, to `step` (5 minutes for the radar, an hour for
// the forecast): "Now", then "In 25 minutes" or "In 3 hours".
export const RADAR_LABEL_STEP = 5 * MINUTE,
  FORECAST_LABEL_STEP = HOUR;
export function radarWhen(time: number, now: number, step: number): string {
  const ahead = Math.round((time - now) / step) * step;
  if (ahead <= 0) return say('Now');
  if (ahead < HOUR) return say('In {minutes} minutes', { minutes: Math.round(ahead / MINUTE) });
  return sayCount('In {count} hour', 'In {count} hours', Math.round(ahead / HOUR));
}

// The observation moves continuously as a single picture. Only the label needs a timer, and it
// reads the animation's own clock so a delayed tick can't put the words out of step with the map.
export function driftPreview(
  canvas: HTMLCanvasElement,
  time: number,
  step: number,
  steps: number,
  prepare: (signal: AbortSignal) => Promise<Drift | undefined>,
  active: () => boolean,
  label: HTMLElement | null,
) {
  const asked = new AbortController(),
    duration = NOW_HOLD + steps * FRAME_TIME;
  let travel: Drift | undefined,
    motion: Animation | undefined,
    timer = 0;
  canvas.style.transition = 'none';
  canvas.toggleAttribute('data-on', true);
  const show = (elapsed: number) => {
    if (!label) return;
    const along = Math.max(0, elapsed - NOW_HOLD) / FRAME_TIME,
      said = radarWhen(time + along * step, Date.now(), RADAR_LABEL_STEP);
    if (label.textContent !== said) label.textContent = said;
  };
  const reset = () => {
    window.clearInterval(timer);
    motion?.cancel();
    motion = undefined;
    show(0);
  };
  const update = () => {
    if (!travel || asked.signal.aborted) return;
    if (!active()) {
      reset();
      return;
    }
    if (motion) return;
    const start = 'translate(0px, 0px)';
    motion = canvas.animate(
      [
        { transform: start },
        { transform: start, offset: NOW_HOLD / duration },
        { transform: `translate(${travel.x}px, ${travel.y}px)` },
      ],
      { duration, iterations: Infinity, easing: 'linear' },
    );
    timer = window.setInterval(() => {
      if (!active()) reset();
      else show(Number(motion?.currentTime ?? 0) % duration);
    }, TICK);
  };
  show(0);
  void prepare(asked.signal).then(distance => {
    travel = distance;
    update();
  });
  return {
    update,
    stop() {
      asked.abort();
      reset();
    },
  };
}

// A picture in the loop, at its time: a radar frame, or an hour of the forecast's precipitation.
export interface PreviewFrame {
  time: number;
}

export class RadarPreview<Frame extends PreviewFrame> {
  private readonly canvases: HTMLCanvasElement[];
  private readonly ready: number[] = [];
  private readonly opacity: number[] = [];
  private from = -1;
  private to = -1;
  private on = -1;
  private readonly active: () => boolean;
  private readonly asked = new AbortController();
  private readonly frames: readonly Frame[];
  private readonly label: HTMLElement | null;
  private readonly step: number;
  private timer = 0;
  private stopped = false;
  // When the playhead last set off from the start, on the page's steady clock, which a change to the
  // time of day doesn't move.
  private began: number | undefined;
  private said = '';
  // Given, a frame's picture is held only while the playhead is on it or about to reach it, and
  // drawn again by this as it nears: a dozen hours then cost three pictures' memory, not twelve.
  private readonly redraw: ((canvas: HTMLCanvasElement, frame: Frame) => void) | undefined;
  // The frames whose canvases hold their pictures now, where they come and go.
  private readonly drawn = new Set<number>();

  // `latest`, if given, is the canvas already showing the first frame, the one now. Each other
  // frame's canvas is placed by `mount`, by default beside `latest`. `label` says the playhead's time.
  // With `redraw`, every frame is ready from the start and `paint` is never asked.
  constructor(
    latest: HTMLCanvasElement | null,
    frames: readonly Frame[],
    step: number,
    paint: (canvas: HTMLCanvasElement, frame: Frame, signal: AbortSignal) => Promise<boolean>,
    active: () => boolean,
    label: HTMLElement | null,
    mount: (canvas: HTMLCanvasElement, frame: Frame) => void = canvas => {
      canvas.className = 'radar-layer frame';
      latest?.before(canvas);
    },
    previous?: RadarPreview<Frame>,
    identity: (frame: Frame) => object = frame => frame,
    redraw?: (canvas: HTMLCanvasElement, frame: Frame) => void,
  ) {
    this.active = active;
    this.frames = frames;
    this.label = label;
    this.step = step;
    this.redraw = redraw;
    const painted = new Map<object, { canvas: HTMLCanvasElement; drawn: boolean }>();
    if (previous) {
      if (previous.frames[0]?.time === frames[0]?.time && previous.step === step) this.began = previous.began;
      previous.frames.forEach((frame, i) => {
        const canvas = previous.canvases[i];
        if (canvas && previous.ready.includes(i))
          painted.set(identity(frame), { canvas, drawn: previous.drawn.has(i) });
      });
    }
    this.canvases = frames.map((frame, i) => {
      const saved = painted.get(identity(frame));
      const canvas = saved?.canvas ?? (i === 0 ? latest : null) ?? document.createElement('canvas');
      if (canvas !== latest) mount(canvas, frame);
      canvas.dataset['frame'] = String(i);
      // The blend is set frame by frame, so no transition lags behind it.
      canvas.style.transition = 'none';
      if (canvas.style.opacity !== '0') canvas.style.opacity = '0';
      canvas.removeAttribute('data-on');
      this.opacity[i] = 0;
      if (saved?.drawn) this.drawn.add(i);
      // Until it is drawn, a canvas of no size, as one let go is (see hold).
      else if (redraw) {
        canvas.width = 0;
        canvas.height = 0;
      }
      if (saved || redraw) this.ready.push(i);
      else
        void paint(canvas, frame, this.asked.signal).then(done => {
          if (this.stopped) return;
          if (done) {
            this.ready.push(i);
            this.ready.sort((a, b) => a - b);
          }
          this.update();
        });
      return canvas;
    });
    if (this.began !== undefined && this.ready.length > 1 && this.active()) this.tick();
    else {
      this.show(0, 0, 0);
      if (this.ready.length > 1) this.update();
    }
  }

  // The playhead `share` of the way from frame `from` to frame `to`, at `time`: those two blend, the
  // one it is nearer is the frame shown, and the corner says its time.
  private show(from: number, to: number, share: number, time = this.frames[from]?.time) {
    const moved = this.from !== from || this.to !== to,
      on = share < 1 / 2 ? from : to;
    if (moved) {
      if (this.from !== from && this.from !== to) this.blend(this.from, 0);
      if (this.to !== from && this.to !== to) this.blend(this.to, 0);
      this.from = from;
      this.to = to;
    }
    this.blend(from, 1 - share);
    if (to !== from) this.blend(to, share);
    if (this.on !== on) {
      this.canvases[this.on]?.removeAttribute('data-on');
      this.canvases[on]?.toggleAttribute('data-on', true);
      this.on = on;
    }
    if (this.label && time !== undefined) {
      const said = radarWhen(time, Date.now(), this.step);
      if (said !== this.said) this.label.textContent = said;
      this.said = said;
    }
    if (moved && this.redraw) this.hold(from, to, this.redraw);
  }

  private blend(i: number, weight: number) {
    const canvas = this.canvases[i];
    if (!canvas) return;
    const opacity = weight * Number(canvas.dataset['peak'] ?? 1);
    if (this.opacity[i] === opacity) return;
    this.opacity[i] = opacity;
    canvas.style.opacity = String(opacity);
  }

  // Holds the pictures of the two frames blending and of the one the playhead reaches next, round
  // to the first after the last, and lets every other go.
  private hold(from: number, to: number, redraw: (canvas: HTMLCanvasElement, frame: Frame) => void) {
    const next = to + 1 < this.frames.length ? to + 1 : 0;
    for (const [i, canvas] of this.canvases.entries()) {
      const frame = this.frames[i];
      if (i === from || i === to || i === next) {
        if (frame && !this.drawn.has(i)) {
          redraw(canvas, frame);
          this.drawn.add(i);
        }
      } else if (this.drawn.delete(i)) {
        // A canvas of no size holds no pixels.
        canvas.width = 0;
        canvas.height = 0;
      }
    }
  }

  // Where the playhead is `elapsed` ms after setting off, among the frames painted so far.
  private place(elapsed: number) {
    const ready = this.ready,
      gaps = ready.length - 1,
      moving = elapsed - NOW_HOLD;
    if (gaps < 1 || moving <= 0) return { from: 0, to: 0, share: 0, time: this.frames[0]?.time };
    const along = Math.min(gaps, moving / FRAME_TIME),
      k = Math.min(gaps - 1, Math.floor(along)),
      from = ready[k] ?? 0,
      to = ready[k + 1] ?? from,
      share = along - k,
      start = this.frames[from]?.time ?? 0,
      end = this.frames[to]?.time ?? start;
    return { from, to, share, time: start + (end - start) * share };
  }

  private tick() {
    this.timer = 0;
    if (this.stopped || this.began === undefined) return;
    if (!this.active()) {
      this.update();
      return;
    }
    const ready = this.ready.length;
    let elapsed = performance.now() - this.began;
    // Round again once the playhead has reached the last frame.
    if (elapsed > NOW_HOLD + (ready - 1) * FRAME_TIME) {
      this.began = performance.now();
      elapsed = 0;
    }
    const { from, to, share, time } = this.place(elapsed);
    this.show(from, to, share, time);
    this.timer = window.setTimeout(() => this.tick(), TICK);
  }

  update() {
    if (this.stopped) return;
    if (!this.active()) {
      window.clearTimeout(this.timer);
      this.timer = 0;
      this.began = undefined;
      this.show(0, 0, 0);
      return;
    }
    if (this.timer || this.ready.length < 2) return;
    this.began ??= performance.now();
    this.timer = window.setTimeout(() => this.tick(), TICK);
  }

  stop() {
    this.stopped = true;
    this.asked.abort();
    window.clearTimeout(this.timer);
    this.timer = 0;
  }
}
