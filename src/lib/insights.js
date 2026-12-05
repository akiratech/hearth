import { isSensor, readingState, readingTimestamp } from './planHelpers.js';

export function medianOf(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Compares each sensor against the other sensors of the same type on its floor.
 * A difference is a reading, not a diagnosis.
 */
export function sensorAudit({ rooms, objects, readingsByObject, now }) {
  const sensors = objects.filter((object) => isSensor(object.kind) && object.room_id);
  const roomById = new Map(rooms.map((room) => [room.id, room]));
  const groups = new Map();
  const rows = sensors.map((device) => {
    const room = roomById.get(device.room_id) || null;
    const state = readingState(device, readingsByObject[device.id], now);
    let group;
    if (room) {
      if (!groups.has(room.floor_id)) groups.set(room.floor_id, new Map());
      const byKind = groups.get(room.floor_id);
      if (!byKind.has(device.kind)) byKind.set(device.kind, []);
      group = byKind.get(device.kind);
    }
    const row = { device, room, state, group, index: -1 };
    if (group && state.state === 'measured' && state.value != null) group.push(row);
    return row;
  });
  for (const byKind of groups.values()) {
    for (const group of byKind.values()) {
      group.sort((a, b) => a.state.value - b.state.value);
      group.forEach((row, index) => { row.index = index; });
    }
  }
  return rows.map(({ device, room, state, group, index }) => {
    const count = (group?.length ?? 0) - (index >= 0 ? 1 : 0);
    const peer = (i) => group[i + (index >= 0 && i >= index ? 1 : 0)].state.value;
    const mid = Math.floor(count / 2);
    const floorMedian = !count ? null : count % 2 ? peer(mid) : (peer(mid - 1) + peer(mid)) / 2;
    const diff =
      state.value != null && floorMedian != null
        ? Math.round((state.value - floorMedian) * 10) / 10
        : null;
    const threshold = device.kind === 'temp_sensor' ? 2 : 7;
    const comparable = state.state === 'measured' && diff != null;
    return {
      device,
      room,
      state,
      floorMedian,
      diff,
      comparable,
      flagged: comparable && Math.abs(diff) >= threshold,
      threshold,
    };
  });
}

/** Rooms ranked by how far they sit from their floor's median measured temperature. */
export function floorSpread({ floorId, rooms, objects, readingsByObject, now }) {
  const floorRooms = rooms.filter((room) => room.floor_id === floorId);
  const measured = [];

  const sensorByRoom = new Map();
  for (const object of objects) {
    if (object.kind === 'temp_sensor' && !sensorByRoom.has(object.room_id)) sensorByRoom.set(object.room_id, object);
  }
  floorRooms.forEach((room) => {
    const sensor = sensorByRoom.get(room.id);
    if (!sensor) return;
    const state = readingState(sensor, readingsByObject[sensor.id], now);
    if (state.state === 'measured' && state.value != null) {
      measured.push({ room, value: state.value });
    }
  });

  const median = medianOf(measured.map((entry) => entry.value));
  return measured
    .map((entry) => ({
      ...entry,
      median,
      diff: median == null ? null : Math.round((entry.value - median) * 10) / 10,
    }))
    .sort((a, b) => Math.abs(b.diff || 0) - Math.abs(a.diff || 0));
}

const WINDOW_MS = 45 * 60 * 1000;

function collect(readingsByObject, devices, metric, from, to) {
  const values = [];
  devices.forEach((device) => {
    (readingsByObject[device.id] || []).forEach((reading) => {
      if (reading.metric !== metric) return;
      const at = readingTimestamp(reading);
      if (at >= from && at < to) values.push(reading.value);
    });
  });
  return values;
}

const avg = (values) =>
  values.length ? Math.round((values.reduce((sum, v) => sum + v, 0) / values.length) * 10) / 10 : null;

function compareMetric(readingsByObject, devices, metric, at) {
  const before = collect(readingsByObject, devices, metric, at - WINDOW_MS, at);
  const after = collect(readingsByObject, devices, metric, at, at + WINDOW_MS);
  const beforeAvg = avg(before);
  const afterAvg = avg(after);
  return {
    before: beforeAvg,
    after: afterAvg,
    delta:
      beforeAvg != null && afterAvg != null
        ? Math.round((afterAvg - beforeAvg) * 10) / 10
        : null,
    beforeCount: before.length,
    afterCount: after.length,
  };
}

export function compareEvent(event, { rooms, objects, readingsByObject }) {
  const at = new Date(event.occurred_at).getTime();
  const room = event.room_id ? rooms.find((r) => r.id === event.room_id) : null;
  const allSensors = objects.filter((o) => isSensor(o.kind));

  let sensors = room ? allSensors.filter((o) => o.room_id === room.id) : allSensors;
  let target = room ? room.name : 'Whole home';
  let note = null;
  if (room && !sensors.length) {
    sensors = allSensors;
    target = 'Whole home';
    note = `No sensor in ${room.name}, so this compares the whole home instead.`;
  }

  return {
    target,
    note,
    temperature: compareMetric(readingsByObject, sensors, 'temperature', at),
    humidity: compareMetric(readingsByObject, sensors, 'humidity', at),
  };
}