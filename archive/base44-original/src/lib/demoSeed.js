import { base44 } from '@/api/base44Client';
import { buildDemoHome } from '@/lib/demoData';

const asList = (result) => (Array.isArray(result) ? result : result?.items ?? []);

async function createMany(entity, payloads) {
  const created = asList(await entity.bulkCreate(payloads));
  if (created.length === payloads.length && created.every((record) => record && record.id)) {
    return created;
  }
  const all = asList(await entity.list({ sort: 'created_date' }));
  return all.slice(-payloads.length);
}

async function loadAll() {
  const [floors, rooms, objects, readings, events, profiles] = await Promise.all([
    base44.entities.Floor.list({ sort: 'sort_order' }),
    base44.entities.Room.list({ sort: 'created_date' }),
    base44.entities.PlanObject.list({ sort: 'created_date' }),
    base44.entities.Reading.list({ sort: '-recorded_at', limit: 600 }),
    base44.entities.HomeEvent.list({ sort: '-occurred_at' }),
    base44.entities.HomeProfile.list(),
  ]);

  return {
    floors: asList(floors),
    rooms: asList(rooms),
    objects: asList(objects),
    readings: asList(readings),
    events: asList(events),
    profile: asList(profiles)[0] || null,
  };
}

async function seedDemo() {
  const home = buildDemoHome();

  const floors = await createMany(
    base44.entities.Floor,
    home.floors.map((floor) => ({ name: floor.name, level: floor.level, sort_order: floor.sort_order }))
  );
  const floorId = {};
  home.floors.forEach((floor, index) => {
    floorId[floor.id] = floors[index].id;
  });

  const rooms = await createMany(
    base44.entities.Room,
    home.rooms.map((room) => ({
      floor_id: floorId[room.floor_id],
      name: room.name,
      x: room.x,
      y: room.y,
      w: room.w,
      h: room.h,
    }))
  );
  const roomId = {};
  home.rooms.forEach((room, index) => {
    roomId[room.id] = rooms[index].id;
  });

  const objects = await createMany(
    base44.entities.PlanObject,
    home.objects.map((object) => ({
      floor_id: floorId[object.floor_id],
      room_id: object.room_id ? roomId[object.room_id] : null,
      kind: object.kind,
      label: object.label,
      x: object.x,
      y: object.y,
      rotation: object.rotation || 0,
      status: object.status || 'online',
      photo_confirmed: false,
    }))
  );
  const objectId = {};
  home.objects.forEach((object, index) => {
    objectId[object.id] = objects[index].id;
  });

  await createMany(
    base44.entities.Reading,
    home.readings.map((reading) => ({
      object_id: objectId[reading.object_id],
      metric: reading.metric,
      value: reading.value,
      recorded_at: reading.recorded_at,
      source: 'measured',
    }))
  );

  await createMany(
    base44.entities.HomeEvent,
    home.events.map((event) => ({
      kind: event.kind,
      title: event.title,
      room_id: event.room_id ? roomId[event.room_id] : null,
      occurred_at: event.occurred_at,
      note: event.note || '',
    }))
  );

  await base44.entities.HomeProfile.create({
    name: home.profile.name,
    location_label: home.profile.location_label,
    outdoor_temp: home.profile.outdoor_temp,
    outdoor_humidity: home.profile.outdoor_humidity,
    outdoor_condition: home.profile.outdoor_condition,
    outdoor_updated_at: home.profile.outdoor_updated_at,
  });
}

let seedPromise = null;

export function ensureDemoHome() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const existing = asList(await base44.entities.Floor.list({ sort: 'sort_order' }));
      if (!existing.length) await seedDemo();
      return loadAll();
    })().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}