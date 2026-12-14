import { HOUR } from '../../lib/time.ts';
import type { TileContext } from '../shared/context.ts';
import { finite } from '../../lib/values.ts';
import { UNITS } from '../../weather/units.ts';
import { numberFormat } from '../../lib/formats.ts';
// Use the closest hourly reading to three hours away. A gap in the series is not a trend.
const TREND_HOURS = 3;
export const trendInterval = (hours: number) => Math.abs(hours - TREND_HOURS) <= 1 / 2;
export function pressureTrendNow(ctx: Pick<TileContext, 'attrs' | 'hourly' | 'now' | 'earlier'>): PressureTrend | null {
  const value = ctx.attrs.pressure,
    ahead = ctx.hourly.find(entry => trendInterval((entry.time - ctx.now) / HOUR) && finite(entry.pressure)),
    earlier = ctx.earlier?.['pressure'];
  return pressureTrend(value, ahead?.pressure, ctx.attrs.pressure_unit, finite(earlier) ? earlier : undefined);
}
// A day's change shows in the last place of each: a whole kilopascal is ten hectopascals.
const PRESSURE_DIGITS: Readonly<Record<string, number>> = {
  [UNITS.inchesOfMercury]: 2,
  [UNITS.kilopascals]: 1,
  [UNITS.poundsPerSquareInch]: 2,
};
export const pressureDigits = (unit: string | undefined): number =>
  (unit === undefined ? undefined : PRESSURE_DIGITS[unit]) ?? 0;

// A pressure as it reads: always to the same places (30.10, 101.3), and whole in the small units.
export const pressureNumber = (
  value: number | null | undefined,
  unit: string | undefined,
  locale: string | undefined,
): string => {
  const digits = pressureDigits(unit);
  return finite(value)
    ? numberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
    : '—';
};

// Rising, falling or steady: the change across three hours, past (history) or ahead (forecast).
export type PressureTrend = 'rising' | 'falling' | 'steady';

const PRESSURE_STEP: Readonly<Record<string, number>> = {
  inHg: 0.03,
  hPa: 1,
  Pa: 100,
  mbar: 1,
  kPa: 0.1,
  mmHg: 0.75,
  psi: 0.015,
};

export function pressureTrend(
  current: number | undefined,
  later: number | undefined,
  unit: string | undefined,
  earlier: number | undefined,
): PressureTrend | null {
  if (!finite(current)) return null;
  const step = (unit === undefined ? undefined : PRESSURE_STEP[unit]) ?? 1;
  const change = finite(earlier) ? current - earlier : finite(later) ? later - current : null;
  if (!finite(change)) return null;
  // Subtracting readings such as 101.3 and 101.2 can land just below the decimal step.
  if (Math.abs(change) + Math.abs(current) * Number.EPSILON < step) return 'steady';
  return change > 0 ? 'rising' : 'falling';
}
