import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { ensureDemoHome } from '@/lib/demoSeed';

const HomeDataContext = createContext(null);

const emptyHome = { floors: [], rooms: [], objects: [], readings: [], events: [], profile: null };

export function HomeDataProvider({ children }) {
  const [home, setHome] = useState(emptyHome);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [now, setNow] = useState(Date.now());
  const homeRef = useRef(home);
  homeRef.current = home;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await ensureDemoHome();
        if (alive) setHome(data);
      } catch (err) {
        if (alive) setError(err?.message || 'Could not load the demo home.');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const addRoom = useCallback(async (payload) => {
    const created = await base44.entities.Room.create({ name: 'New room', ...payload });
    setHome((current) => ({ ...current, rooms: [...current.rooms, created] }));
    return created;
  }, []);

  const updateRoom = useCallback(async (id, patch) => {
    setHome((current) => ({
      ...current,
      rooms: current.rooms.map((room) => (room.id === id ? { ...room, ...patch } : room)),
    }));
    await base44.entities.Room.update(id, patch);
  }, []);

  const deleteRoom = useCallback(async (id) => {
    const doomed = homeRef.current.objects.filter((object) => object.room_id === id).map((o) => o.id);
    setHome((current) => ({
      ...current,
      rooms: current.rooms.filter((room) => room.id !== id),
      objects: current.objects.filter((object) => object.room_id !== id),
      readings: current.readings.filter((reading) => !doomed.includes(reading.object_id)),
    }));
    await base44.entities.PlanObject.deleteMany({ room_id: id });
    if (doomed.length) {
      await base44.entities.Reading.deleteMany({ object_id: { $in: doomed } });
    }
    await base44.entities.Room.delete(id);
  }, []);

  const addObject = useCallback(async (payload) => {
    const created = await base44.entities.PlanObject.create({
      floor_id: null,
      room_id: null,
      kind: 'window',
      label: 'Object',
      x: 100,
      y: 100,
      rotation: 0,
      status: 'online',
      photo_confirmed: false,
      ...payload,
    });
    setHome((current) => ({ ...current, objects: [...current.objects, created] }));
    return created;
  }, []);

  const updateObject = useCallback(async (id, patch) => {
    setHome((current) => ({
      ...current,
      objects: current.objects.map((object) =>
        object.id === id ? { ...object, ...patch } : object
      ),
    }));
    await base44.entities.PlanObject.update(id, patch);
  }, []);

  const deleteObject = useCallback(async (id) => {
    setHome((current) => ({
      ...current,
      objects: current.objects.filter((object) => object.id !== id),
      readings: current.readings.filter((reading) => reading.object_id !== id),
    }));
    await base44.entities.Reading.deleteMany({ object_id: id });
    await base44.entities.PlanObject.delete(id);
  }, []);

  const addEvent = useCallback(async (payload) => {
    const created = await base44.entities.HomeEvent.create({
      kind: 'other',
      title: 'Logged change',
      room_id: null,
      occurred_at: new Date().toISOString(),
      note: '',
      ...payload,
    });
    setHome((current) => ({
      ...current,
      events: [created, ...current.events].sort(
        (a, b) => new Date(b.occurred_at) - new Date(a.occurred_at)
      ),
    }));
    return created;
  }, []);

  const updateProfile = useCallback(async (patch) => {
    const profile = homeRef.current.profile;
    setHome((current) => ({ ...current, profile: { ...current.profile, ...patch } }));
    if (profile?.id) await base44.entities.HomeProfile.update(profile.id, patch);
  }, []);

  const value = useMemo(
    () => ({
      ...home,
      now,
      loading,
      error,
      actions: {
        addRoom,
        updateRoom,
        deleteRoom,
        addObject,
        updateObject,
        deleteObject,
        addEvent,
        updateProfile,
      },
    }),
    [
      home,
      now,
      loading,
      error,
      addRoom,
      updateRoom,
      deleteRoom,
      addObject,
      updateObject,
      deleteObject,
      addEvent,
      updateProfile,
    ]
  );

  return <HomeDataContext.Provider value={value}>{children}</HomeDataContext.Provider>;
}

export function useHomeData() {
  const ctx = useContext(HomeDataContext);
  if (!ctx) throw new Error('useHomeData must be used inside HomeDataProvider');
  return ctx;
}