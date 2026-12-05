import { readingState } from './planHelpers.js';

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
  const channel = (i) => Math.round(from[i] + (to[i] - from[i]) * f);
  return `rgba(${channel(0)}, ${channel(1)}, ${channel(2)}, ${alpha})`;
}

export const HEAT_GRADIENT_CSS = `linear-gradient(90deg, ${STOPS.map(
  (stop) => `rgb(${stop.rgb.join(' ')})`
).join(', ')})`;

/** Illustrative interpolation, never a physical airflow model. */
export function buildHeatCells({rooms, objects, readingsByObject, now, step=22}) {
  if (!Number.isFinite(step) || step<4) return [];
  const cells=[];
  const sensorsByRoom = new Map();
  for (const object of objects) {
    if (object.kind !== 'temp_sensor' || !Number.isFinite(object.x) || !Number.isFinite(object.y)) continue;
    if (!sensorsByRoom.has(object.room_id)) sensorsByRoom.set(object.room_id, []);
    sensorsByRoom.get(object.room_id).push(object);
  }
  for(const room of rooms) {
    const sensors=(sensorsByRoom.get(room.id) || []).filter(o=>o.floor_id===room.floor_id && o.x>=room.x && o.x<=room.x+room.w && o.y>=room.y && o.y<=room.y+room.h)
      .map(o=>({...o,reading:readingState(o,readingsByObject[o.id],now)}))
      .filter(o=>o.reading.state==='measured' && Number.isFinite(o.reading.value));
    if(sensors.length<2) continue;
    for(let x=room.x+2;x<room.x+room.w-2;x+=step) for(let y=room.y+2;y<room.y+room.h-2;y+=step) {
      let sum=0,weight=0;
      for(const o of sensors){const w=1/Math.max((o.x-x)**2+(o.y-y)**2,100);sum+=o.reading.value*w;weight+=w;}
      cells.push({x,y,w:Math.min(step,room.x+room.w-2-x),h:Math.min(step,room.y+room.h-2-y),value:sum/weight,roomId:room.id,estimated:true,sensorCount:sensors.length});
    }
  }
  return cells;
}
