import test from 'node:test';
import assert from 'node:assert/strict';

const key = 'hearth-demo-home-v1';
let seq = 0;
const tab = async () => (await import(`../src/api/localStore.js?tab=${++seq}`)).localStore;
function storage(initial) {
  const values = new Map(initial === undefined ? [] : [[key, initial]]);
  globalThis.localStorage = {
    getItem: (name) => values.get(name) ?? null,
    setItem: (name, value) => values.set(name, value),
  };
  return values;
}

test('malformed JSON stays untouched until an explicit reset', async () => {
  const values = storage('{');
  const store = await tab();
  assert.throws(() => store.loadHome(), /Saved demo data could not be read/);
  assert.equal(values.get(key), '{');
  store.resetDemo();
  assert.ok((await tab()).loadHome().floors.length);
});

test('storage access denial is distinguishable from malformed data', async () => {
  storage();
  const store = await tab();
  localStorage.getItem = () => { throw new Error('denied'); };
  assert.throws(() => store.loadHome(), /Browser storage is unavailable/);
});

test('sequential competing tabs cannot erase edits, revive a deletion, or reset stale data', async () => {
  storage();
  const a = await tab();
  const b = await tab();
  const room = await a.entities.Room.create({ name: 'To be removed' });
  b.loadHome();
  await a.entities.Room.delete(room.id);
  const preserved = await a.entities.Room.create({ name: 'Keep this edit' });

  await assert.rejects(b.entities.Room.update(room.id, { name: 'Revived' }), /Another tab changed/);
  await assert.rejects(b.entities.Room.create({ name: 'Stale edit' }), /Another tab changed/);
  assert.throws(() => b.resetDemo(), /Another tab changed/);
  const parts = (await tab()).loadHome().rooms;
  assert.ok(!parts.some(({ id }) => id === room.id));
  assert.ok(parts.some(({ id, name }) => id === preserved.id && name === 'Keep this edit'));
});

test('window toggle and timeline commit together; retry after failed save works', async () => {
  storage();
  const store = await tab();
  const before = store.loadHome();
  const window = before.objects.find(({ kind }) => kind === 'window');
  const open = !window.window_open;
  const save = localStorage.setItem;
  localStorage.setItem = () => { throw new Error('quota'); };
  await assert.rejects(store.logWindowState(window.id, open), /Could not save/);
  assert.deepEqual((await tab()).loadHome(), before);
  localStorage.setItem = save;
  await store.logWindowState(window.id, open);
  const after = (await tab()).loadHome();
  assert.equal(after.objects.find(({ id }) => id === window.id).window_open, open);
  assert.equal(after.events.length, before.events.length + 1);
});

test('unchanged snapshot tables retain identity after a delete and cannot be mutated', async () => {
  storage();
  const store = await tab();
  const room = await store.entities.Room.create({ name: 'Remove this', photo_uri:'data:image/jpeg;base64,AAAA' });
  const before = store.snapshotHome();
  assert.throws(() => { before.rooms[0].name = 'Not a persisted edit'; }, TypeError);
  await store.deleteRoom(room.id);
  const after = store.snapshotHome();
  assert.equal(before.floors, after.floors);
  assert.equal(before.events, after.events);
  assert.notEqual(before.rooms, after.rooms);
  assert.ok(!after.rooms.some(r => r.id === room.id));
  assert.ok(before.rooms.some(r => r.id === room.id));
  assert.deepEqual((await tab()).loadHome(), after);
});

test('unchanged photo-bearing rows are not reserialized and survive a fresh tab', async () => {
  const values = storage();
  const store = await tab();
  const photo = 'data:image/jpeg;base64,' + 'A'.repeat(200_000);
  const pictured = await store.entities.Room.create({ name: 'Photo room', photo_uri: photo });
  const other = await store.entities.Room.create({ name: 'Other room' });
  const stringify = JSON.stringify;
  let serializedPhoto = false;
  JSON.stringify = (value, ...args) => {
    if (value?.photo_uri === photo || value === photo) serializedPhoto = true;
    return stringify(value, ...args);
  };
  try {
    await store.entities.Room.update(other.id, { name: 'Renamed' });
  } finally {
    JSON.stringify = stringify;
  }
  assert.equal(serializedPhoto, false);
  assert.equal(JSON.parse(values.get(key)).rooms.find(r=>r.id===pictured.id).photo_uri, photo);
  assert.equal((await tab()).loadHome().rooms.find(r=>r.id===pictured.id).photo_uri, photo);
});
