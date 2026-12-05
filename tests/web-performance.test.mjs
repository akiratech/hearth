import assert from 'node:assert/strict';
import test from 'node:test';
import { buildHeatCells } from '../src/lib/heatfield.js';
import { compareEvent, floorSpread, sensorAudit } from '../src/lib/insights.js';
import { FRESH_LIMIT_MS, indexReadings, latestFreshnessBoundary, readingState } from '../src/lib/planHelpers.js';

const now = Date.parse('2026-12-05T13:00:00Z');
const room = (id, floor_id = 'main') => ({ id, floor_id, x: 0, y: 0, w: 90, h: 90 });
const sample = (object_id, value, at = now, metric = 'temperature') =>
  ({ object_id, value, metric, recorded_at: new Date(at).toISOString() });
const sensor = (id, room_id = 'r', extra = {}) =>
  ({ id, room_id, floor_id: 'main', x: 15, y: 15, kind: 'temp_sensor', status: 'online', ...extra });

test('clock stays stable between changes and preserves exact freshness semantics', () => {
  const list = indexReadings([sample('a', 70), sample('b', 90, now + 2000)]);
  assert.equal(latestFreshnessBoundary(list, now + 500), now);
  assert.equal(latestFreshnessBoundary(list, now + 1999), now);
  assert.equal(latestFreshnessBoundary(list, now + 2000), now + 2000);
  for (const at of [now - 100, now, now + 1500, now + 2000, now + FRESH_LIMIT_MS, now + FRESH_LIMIT_MS + 1]) {
    for (const id of ['a', 'b']) {
      assert.deepEqual(readingState(sensor(id), list[id], latestFreshnessBoundary(list, at)),
        readingState(sensor(id), list[id], at));
    }
  }
});

test('peer medians exclude self, other floors, other types and offline or stale peers', () => {
  const rooms = [room('r'), room('up', 'second')];
  const objects = [sensor('a'), sensor('b'), sensor('c'), sensor('off', 'r', { status:'offline' }),
    sensor('stale'), sensor('upper', 'up'), sensor('humid', 'r', { kind: 'humidity_sensor' })];
  const readingsByObject = indexReadings([sample('a', 68), sample('b', 68), sample('c', 76),
    sample('off', 90), sample('stale', 91, now - FRESH_LIMIT_MS - 1), sample('upper', 89), sample('humid', 45)]);
  const audit = sensorAudit({ rooms, objects, readingsByObject, now });
  assert.deepEqual(audit.map(r => r.floorMedian), [72, 72, 68, 68, 68, null, null]);
  assert.deepEqual(audit.map(r => r.comparable), [true, true, true, false, false, false, false]);
  const [floor] = floorSpread({ floorId:'main', rooms, objects, readingsByObject, now });
  assert.equal(floor.value, 68);
});

test('timeline comparison still uses the two 45-minute windows without a wall clock', () => {
  const objects = [sensor('a')];
  const readingsByObject = indexReadings([sample('a', 20, now - 46*60000), sample('a', 68, now - 1000),
    sample('a', 72), sample('a', 75, now + 45*60000)]);
  const row = compareEvent({ room_id:'r', occurred_at:new Date(now).toISOString() },
    { rooms:[room('r')], objects, readingsByObject });
  assert.deepEqual(row.temperature, { before:68, after:72, delta:4, beforeCount:1, afterCount:1 });
});

test('heat layers use only fresh in-room sensors on that floor, then expire', () => {
  const rooms = [room('r'), room('other')];
  const objects = [sensor('a'), sensor('b', 'r', { x: 72 }), sensor('outside', 'r', {x:250}),
    sensor('offFloor', 'r', {floor_id:'elsewhere'}), sensor('else', 'other')];
  const readingsByObject = indexReadings(objects.map(o => sample(o.id, o.id === 'a' ? 68 : 72)));
  const cells = buildHeatCells({rooms,objects,readingsByObject,now});
  assert.ok(cells.length > 0 && cells.every(c => c.roomId === 'r' && c.sensorCount === 2 && c.value >= 68 && c.value <= 72));
  assert.deepEqual(buildHeatCells({rooms,objects,readingsByObject,now:now + FRESH_LIMIT_MS + 1}), []);
});
