import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { localStore } from '@/api/localStore';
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
    const created = await localStore.entities.Room.create({ name: 'New room', ...payload });
    setHome((current) => ({ ...current, rooms: [...current.rooms, created] }));
    return created;
  }, []);

  const updateRoom = useCallback(async (id, patch) => {
    await localStore.entities.Room.update(id, patch);
    setHome((current) => ({
      ...current,
      rooms: current.rooms.map((room) => (room.id === id ? { ...room, ...patch } : room)),
    }));

  }, []);

  const deleteRoom = useCallback(async (id) => {
    await localStore.deleteRoom(id);
    setHome(localStore.loadHome());
  }, []);

  const addObject = useCallback(async (payload) => {
    const created = await localStore.entities.PlanObject.create({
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
    await localStore.entities.PlanObject.update(id, patch);
    setHome((current) => ({
      ...current,
      objects: current.objects.map((object) =>
        object.id === id ? { ...object, ...patch } : object
      ),
    }));

  }, []);

  const deleteObject = useCallback(async (id) => {
    await localStore.deleteObject(id);
    setHome(localStore.loadHome());
  }, []);

  const addEvent = useCallback(async (payload) => {
    const created = await localStore.entities.HomeEvent.create({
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
        (a, b) => new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime()
      ),
    }));
    return created;
  }, []);

  const updateProfile = useCallback(async (patch) => {
    const profile = homeRef.current.profile;
    if (profile?.id) await localStore.entities.HomeProfile.update(profile.id, patch);
    setHome((current) => ({ ...current, profile: { ...current.profile, ...patch } }));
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