export const VIEW_W = 1000;
export const VIEW_H = 620;
export const FRESH_LIMIT_MS = 30 * 60 * 1000;

export const KIND_LABEL = {
  window: 'Window',
  door: 'Door',
  vent: 'Vent',
  fan: 'Fan',
  purifier: 'Air purifier',
  temp_sensor: 'Temperature sensor',
  humidity_sensor: 'Humidity sensor',
};

export const PLACEABLE_KINDS = [
  'window',
  'door',
  'vent',
  'temp_sensor',
  'humidity_sensor',
  'fan',
  'purifier',
];

export function isSensor(kind) {
  return kind === 'temp_sensor' || kind === 'humidity_sensor';
}

// Rows are immutable in the demo store. Keep parsed timestamps out of saved records.
const readingTimes = new WeakMap();
export function readingTimestamp(reading) {
  if (!readingTimes.has(reading)) readingTimes.set(reading, Date.parse(reading.recorded_at));
  return readingTimes.get(reading);
}

export function latestFreshnessBoundary(readingsByObject, now) {
  let boundary = -Infinity;
  for (const readings of Object.values(readingsByObject)) {
    if (!readings.length) continue;
    const recorded = readingTimestamp(readings[0]);
    if (recorded <= now) boundary = Math.max(boundary, recorded);
    const stale = recorded + FRESH_LIMIT_MS + 1;
    if (stale <= now) boundary = Math.max(boundary, stale);
  }
  return boundary;
}

export function indexReadings(readings) {
  const map = Object.create(null);
  for (const r of readings) {
    if (!map[r.object_id]) map[r.object_id] = [];
    map[r.object_id].push(r);
  }
  for (const id of Object.keys(map)) {
    map[id].sort((a, b) => readingTimestamp(b) - readingTimestamp(a));
  }
  return map;
}

export function latestReading(readingsByObject, objectId) {
  const list = readingsByObject[objectId];
  return list && list.length ? list[0] : null;
}

export function ageMinutes(iso, now) {
  if (!iso) return null;
  return Math.round((now - new Date(iso).getTime()) / 60000);
}

export function ageLabel(iso, now) {
  const m = ageMinutes(iso, now);
  if (m == null) return 'no reading';
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.floor(h / 24)} d ago`;
}

export function shortAge(iso, now) {
  const m = ageMinutes(iso, now);
  if (m == null) return '—';
  if (m < 1) return 'now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

export function clockLabel(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function dayTimeLabel(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}

export function readingState(device, readingsForDevice, now) {
  const latest = readingsForDevice && readingsForDevice.length ? readingsForDevice[0] : null;
  if (!latest) {
    return { state: device.status === 'offline' ? 'offline' : 'empty', value: null, at: null };
  }
  const recorded = readingTimestamp(latest);
  if (!Number.isFinite(latest.value) || !Number.isFinite(recorded) || recorded > now) return {state:'empty',value:null,at:null};
  if (device.status === 'offline') {
    return { state: 'offline', value: latest.value, at: latest.recorded_at };
  }
  const age = now - recorded;
  if (age > FRESH_LIMIT_MS) {
    return { state: 'stale', value: latest.value, at: latest.recorded_at };
  }
  return { state: 'measured', value: latest.value, at: latest.recorded_at };
}

function sharedEdge(a, b) {
  const EPS = 12;
  const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);

  const rightToLeft = Math.abs(a.x + a.w - b.x) <= EPS;
  const leftToRight = Math.abs(b.x + b.w - a.x) <= EPS;
  if ((rightToLeft || leftToRight) && overlapY > 40) {
    return {
      axis: 'vertical',
      line: rightToLeft ? a.x + a.w : b.x + b.w,
      from: Math.max(a.y, b.y),
      to: Math.min(a.y + a.h, b.y + b.h),
    };
  }

  const bottomToTop = Math.abs(a.y + a.h - b.y) <= EPS;
  const topToBottom = Math.abs(b.y + b.h - a.y) <= EPS;
  if ((bottomToTop || topToBottom) && overlapX > 40) {
    return {
      axis: 'horizontal',
      line: bottomToTop ? a.y + a.h : b.y + b.h,
      from: Math.max(a.x, b.x),
      to: Math.min(a.x + a.w, b.x + b.w),
    };
  }

  return null;
}

/** Two rooms only inform each other when a doorway connects them. */
function connectedThroughDoorway(a, b, objects) {
  const edge = sharedEdge(a, b);
  if (!edge) return false;
  const TOLERANCE = 16;
  return objects.some((object) => {
    if (object.kind !== 'door' || object.floor_id !== a.floor_id) return false;
    if (edge.axis === 'vertical') {
      return (
        Math.abs(object.x - edge.line) <= TOLERANCE &&
        object.y >= edge.from - TOLERANCE &&
        object.y <= edge.to + TOLERANCE
      );
    }
    return (
      Math.abs(object.y - edge.line) <= TOLERANCE &&
      object.x >= edge.from - TOLERANCE &&
      object.x <= edge.to + TOLERANCE
    );
  });
}

function metricForKind(kind) {
  return kind === 'temp_sensor' ? 'temperature' : 'humidity';
}

function stateFor(room, ctx, metric) {
  const { objects, readingsByObject, rooms, now } = ctx;
  const kind = metric === 'temperature' ? 'temp_sensor' : 'humidity_sensor';
  const devices=objects.filter(o=>o.room_id===room.id && o.floor_id===room.floor_id && o.kind===kind);
  const states=devices.map(o=>({...readingState(o,readingsByObject[o.id],now),deviceId:o.id,deviceLabel:o.label}));
  const fresh=states.filter(s=>s.state==='measured' && Number.isFinite(s.value));
  if(fresh.length) return {state:'measured', value:fresh.reduce((a,s)=>a+s.value,0)/fresh.length,
    at:fresh.map(s=>s.at).sort()[0],count:fresh.length,min:Math.min(...fresh.map(s=>s.value)),max:Math.max(...fresh.map(s=>s.value)),
    deviceIds:fresh.map(s=>s.deviceId),deviceId:fresh[0].deviceId,deviceLabel:fresh.length===1?fresh[0].deviceLabel:'Sensor mean'};
  if(states.length) return states.filter(s=>s.value!=null).sort((a,b)=>new Date(b.at).getTime()-new Date(a.at).getTime())[0] || states[0];
  const neighbours = rooms.filter(
    (r) => r.floor_id === room.floor_id && r.id !== room.id && connectedThroughDoorway(r, room, objects)
  );
  const contributions = [];
  for (const n of neighbours) {
    const nd = objects.find((o) => o.room_id === n.id && o.kind === kind);
    if (!nd) continue;
    const st = readingState(nd, readingsByObject[nd.id], now);
    if (st.state === 'measured' && st.value != null) {
      contributions.push({ room: n.name, value: st.value });
    }
  }
  if (contributions.length) {
    const avg = contributions.reduce((s, c) => s + c.value, 0) / contributions.length;
    return {
      state: 'estimated',
      value: Math.round(avg * 10) / 10,
      at: null,
      from: contributions.map((c) => c.room),
    };
  }
  return { state: 'unknown', value: null, at: null };
}

export function deriveRoomClimate(room, ctx) {
  const temperature = stateFor(room, ctx, 'temperature');
  const humidity = stateFor(room, ctx, 'humidity');
  const states = [temperature.state, humidity.state];
  let tone = 'unknown';
  if (states.includes('measured')) tone = 'measured';
  else if (states.includes('stale')) tone = 'stale';
  else if (states.includes('offline')) tone = 'offline';
  else if (states.includes('estimated')) tone = 'estimated';
  else if (states.includes('empty')) tone = 'offline';
  return { temperature, humidity, tone };
}

const clamp01 = (n) => Math.min(1, Math.max(0, n));

export function tempHue(v) {
  const t = clamp01((v - 63) / 17);
  return Math.round(205 - t * 182);
}

export function humHue(v) {
  const t = clamp01((v - 30) / 35);
  return Math.round(36 + t * 150);
}

const FILL = {
  measured: [34, 85],
  estimated: [18, 90],
  stale: [10, 90],
  offline: [0, 0],
  unknown: [0, 0],
};

export function toneFill(climate) {
  const t = climate.temperature.value;
  const h = climate.humidity.value;
  if (climate.tone === 'unknown' || (t == null && h == null)) return '#F1EEE7';
  const hue = t != null ? tempHue(t) : humHue(h);
  const [sat, light] = FILL[climate.tone] || FILL.estimated;
  return `hsl(${hue} ${sat}% ${light}%)`;
}

export function toneStroke(climate) {
  const t = climate.temperature.value;
  const h = climate.humidity.value;
  if (climate.tone === 'unknown' || (t == null && h == null)) return '#C9C4B8';
  const hue = t != null ? tempHue(t) : humHue(h);
  const strong = climate.tone === 'measured';
  return `hsl(${hue} ${strong ? 32 : 20}% ${strong ? 54 : 66}%)`;
}

export function roomStatusLabel(climate) {
  switch (climate.tone) {
    case 'measured':
      return 'Sensor summary';
    case 'estimated':
      return 'Estimated';
    case 'stale':
      return 'Stale reading';
    case 'offline':
      return 'Sensor offline';
    default:
      return 'No sensor';
  }
}

export function roomValueText(climate) {
  const t = climate.temperature;
  const h = climate.humidity;
  const parts = [];
  if (t.value != null) parts.push(`${Math.round(t.value)}°F${t.state === 'estimated' ? ' est.' : t.count>1 ? ' avg.' : ''}`);
  if (h.value != null) parts.push(`${Math.round(h.value)}%${h.state === 'estimated' ? ' est.' : h.count>1 ? ' avg.' : ''}`);
  if (parts.length) return parts.join('  ·  ');
  if (climate.tone === 'offline') return 'Sensor offline';
  return 'No sensor data';
}

function stateWords(state) {
  switch (state) {
    case 'measured':
      return 'measured now';
    case 'estimated':
      return 'estimated from neighbouring rooms';
    case 'stale':
      return 'last reading is stale';
    case 'offline':
      return 'sensor offline';
    case 'empty':
      return 'no readings yet';
    default:
      return 'unknown';
  }
}

export function climateAria(room, climate) {
  const t = climate.temperature;
  const h = climate.humidity;
  const bits = [room.name];
  if (t.value != null) bits.push(`temperature ${Math.round(t.value)} degrees Fahrenheit, ${stateWords(t.state)}`);
  else bits.push('no temperature data');
  if (h.value != null) bits.push(`humidity ${Math.round(h.value)} percent, ${stateWords(h.state)}`);
  else bits.push('no humidity data');
  return bits.join(', ');
}

export function sensorPin(device, readingsByObject, now, { includeAge = true } = {}) {
  const st = readingState(device, readingsByObject[device.id], now);
  const isTemp = device.kind === 'temp_sensor';
  const unit = isTemp ? '°' : '%';
  const pin = {
    text: st.value == null ? '—' : `${Math.round(st.value)}${unit}`,
    caption: '',
    ring: isTemp ? '#C08A63' : '#6F9A99',
    fill: '#FFFDF9',
    textColor: '#26302B',
    dot: '#5C8A66',
    state: st.state,
    dashed: false,
    value: st.value,
    at: st.at,
    unit,
    kind: device.kind,
  };
  if (st.state === 'measured') {
    pin.caption = includeAge ? shortAge(st.at, now) : '';
  } else if (st.state === 'stale') {
    pin.caption = includeAge ? `stale ${shortAge(st.at, now)}` : 'stale';
    pin.ring = '#B79B62';
    pin.fill = '#F8F3E7';
    pin.textColor = '#7A6A4F';
    pin.dot = '#B79B62';
  } else if (st.state === 'offline') {
    pin.caption = 'offline';
    pin.ring = '#B8B3A7';
    pin.fill = '#F3F1EA';
    pin.textColor = '#8A867C';
    pin.dot = '#B8B3A7';
    pin.dashed = true;
  } else {
    pin.caption = 'no data';
    pin.ring = '#B8B3A7';
    pin.fill = '#F3F1EA';
    pin.textColor = '#8A867C';
    pin.dot = '#B8B3A7';
  }
  return pin;
}

export function pinAria(device, pin) {
  const unitWord = pin.kind === 'temp_sensor' ? 'degrees Fahrenheit' : 'percent';
  if (pin.value == null) return `${device.label}, no readings available`;
  return `${device.label}, ${Math.round(pin.value)} ${unitWord}, ${pin.caption || stateWords(pin.state)}`;
}