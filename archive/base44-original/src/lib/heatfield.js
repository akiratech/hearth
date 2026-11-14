import { readingState } from '@/lib/planHelpers';

/**
 * A weather-map style scale: cold blue through teal and yellow to warm red.
 * The numeric range is fixed so the same temperature always means the same colour.
 */
const STOPS = [
  { at: 62, rgb: [30, 82, 196] },
  { at: 66, rgb: [45, 150, 214] },
  { at: 69, rgb: [86, 190, 180] },
  { at: 72, rgb: [178, 204, 110] },
  { at: 75, rgb: [242, 172, 62] },
  { at: 78, rgb: [224, 88, 52] },
];

export const TEMP_RANGE = { min: 62, max: 80 };

export function heatColor(value, alpha = 0.8) {
  const t = Math.min(1, Math.max(0, (value - TEMP_RANGE.min) / (TEMP_RANGE.max - TEMP_RANGE.min)));
  const pos = t * (STOPS.length - 1);
  const index = Math.min(STOPS.length - 2, Math.floor(pos));
  const f = pos - index;
  const from = STOPS[index].rgb;
  const to = STOPS[index + 1].rgb;
  const rgb = from.map((channel, i) => Math.round(channel + (to[i] - channel) * f));
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

export const HEAT_GRADIENT_CSS = `linear-gradient(90deg, ${STOPS.map(
  (stop) => `rgb(${stop.rgb.join(' ')})`
).join(', ')})`;

/**
 * Cells are painted only inside rooms that hold a fresh measured temperature.
 * A cell's value is a distance-weighted blend of the measured sensors on the floor,
 * so colour moves smoothly toward a neighbouring sensor instead of stepping at a wall.
 */
export function buildHeatCells({ rooms, objects, readingsByObject, now, step = 22 }) {
  const sensors = objects
    .filter((object) => object.kind === 'temp_sensor')
    .map((object) => ({
      x: object.x,
      y: object.y,
      state: readingState(object, readingsByObject[object.id], now),
    }))
    .filter((sensor) => sensor.state.state === 'measured' && sensor.state.value != null)
    .map((sensor) => ({ x: sensor.x, y: sensor.y, value: sensor.state.value }));

  if (!sensors.length) return [];

  const cells = [];
  rooms.forEach((room) => {
    for (let x = room.x + 10; x < room.x + room.w - 6; x += step) {
      for (let y = room.y + 10; y < room.y + room.h - 6; y += step) {
        let weighted = 0;
        let total = 0;
        sensors.forEach((sensor) => {
          const dx = sensor.x - x;
          const dy = sensor.y - y;
          const weight = 1 / Math.max(dx * dx + dy * dy, 900);
          weighted += sensor.value * weight;
          total += weight;
        });
        if (!total) continue;
        cells.push({ x, y, w: step, h: step, value: weighted / total });
      }
    }
  });

  return cells;
}