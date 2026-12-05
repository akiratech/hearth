import { useEffect, useMemo, useState } from 'react';
import FloorTabs from '@/components/plan/FloorTabs';
import FloorPlan from '@/components/plan/FloorPlan';
import PlanToolbar from '@/components/plan/PlanToolbar';
import PlanLegend from '@/components/plan/PlanLegend';
import OutdoorCard from '@/components/OutdoorCard';
import RoomList from '@/components/RoomList';
import Inspector from '@/components/Inspector';
import ComfortGuidance from '@/components/ComfortGuidance';
import { useReadingClock } from '@/lib/useHomeClock';
import { useHomeData } from '@/lib/HomeDataContext';
import {
  KIND_LABEL, VIEW_H, VIEW_W,
  deriveRoomClimate,
  indexReadings,
  isSensor,
  sensorPin,
} from '@/lib/planHelpers';

export default function MapPage() {
  const { floors, rooms, objects, readings, profile, loading, actions } = useHomeData();
  const [floorId, setFloorId] = useState(null);
  const [mode, setMode] = useState('view');
  const [tool, setTool] = useState('select');
  const [selection, setSelection] = useState(null);

  useEffect(() => {
    if (!floorId && floors.length) setFloorId(floors[0].id);
  }, [floors, floorId]);

  const activeFloor = floors.find((f) => f.id === floorId) || floors[0] || null;

  const readingsByObject = useMemo(() => indexReadings(readings), [readings]);
  const now = useReadingClock(readingsByObject);

  const floorRooms = useMemo(
    () => (activeFloor ? rooms.filter((r) => r.floor_id === activeFloor.id) : []),
    [rooms, activeFloor]
  );
  const floorObjects = useMemo(
    () => (activeFloor ? objects.filter((o) => o.floor_id === activeFloor.id) : []),
    [objects, activeFloor]
  );

  const climates = useMemo(() => {
    const map = {};
    floorRooms.forEach((room) => {
      map[room.id] = deriveRoomClimate(room, { rooms, objects, readingsByObject, now });
    });
    return map;
  }, [floorRooms, rooms, objects, readingsByObject, now]);

  const pins = useMemo(() => {
    const map = {};
    floorObjects.forEach((object) => {
      if (isSensor(object.kind)) map[object.id] = sensorPin(object, readingsByObject, now, { includeAge: false });
    });
    return map;
  }, [floorObjects, readingsByObject, now]);

  const counts = useMemo(() => {
    const tally = { measured: 0, estimated: 0, stale: 0, offline: 0, unknown: 0 };
    Object.values(climates).forEach((climate) => {
      tally[climate.tone] = (tally[climate.tone] || 0) + 1;
    });
    return tally;
  }, [climates]);

  const selectedRoom = selection?.type === 'room' ? rooms.find((r) => r.id === selection.id) : null;
  const selectedObject =
    selection?.type === 'object' ? objects.find((o) => o.id === selection.id) : null;

  const handleFloorChange = (id) => {
    setFloorId(id);
    setSelection(null);
  };

  const handlePlace = async (kind, x, y) => {
    if (!activeFloor) return;
    const targetRoom = floorRooms.find(
      (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h
    );
    const created = await actions.addObject({
      floor_id: activeFloor.id,
      room_id: targetRoom ? targetRoom.id : null,
      kind,
      label: KIND_LABEL[kind] || 'Object',
      x: Math.round(x),
      y: Math.round(y),
    });
    if (created) setSelection({ type: 'object', id: created.id });
  };

  const handleDrawRoom = async (rect) => {
    if (!activeFloor) return;
    const created = await actions.addRoom({ floor_id: activeFloor.id, name: 'New room', ...rect });
    if (created) {
      setSelection({ type: 'room', id: created.id });
      setTool('select');
    }
  };

  const handleMove = (type, id, patch) => {
    if (type === 'room') actions.updateRoom(id, patch);
    else actions.updateObject(id, patch);
  };

  const selected = selectedRoom || selectedObject;
  const nudge = (dx, dy) => {
    if (!selected || !selection || mode !== 'edit') return;
    const x = Math.max(0, Math.min(VIEW_W - (selectedRoom?.w || 0), selected.x + dx));
    const y = Math.max(0, Math.min(VIEW_H - (selectedRoom?.h || 0), selected.y + dy));
    handleMove(selection.type, selection.id, { x, y });
  };

  const handleDelete = async () => {
    if (!selection) return;
    if (await (selection.type === 'room'
      ? actions.deleteRoom(selection.id) : actions.deleteObject(selection.id))) setSelection(null);
  };

  if (loading || !activeFloor) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div className="h-8 w-56 animate-pulse rounded-full bg-secondary" />
        <div className="mt-6 card-soft h-[420px] animate-pulse bg-secondary/40" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-6 sm:px-6 lg:pt-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Home comfort map
          </p>
          <h1 className="mt-1.5 font-display text-3xl leading-none sm:text-[2.6rem]">
            {profile?.name || 'Demo home'}
          </h1>
          <p className="mt-2 text-[12.5px] text-muted-foreground">{profile?.location_label}</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 text-[11.5px] text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-[#B4623F]" aria-hidden="true" />
          Fictional demo data
        </span>
      </header>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_336px]">
        <section className="card-soft min-w-0 p-4 sm:p-6" aria-label="Floor plan">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <FloorTabs floors={floors} activeId={activeFloor.id} onChange={handleFloorChange} />
            <div className="flex items-center gap-1 rounded-full bg-secondary/80 p-1 text-[12px]">
              <button
                type="button"
                onClick={() => {
                  setMode('view');
                  setTool('select');
                }}
                aria-pressed={mode === 'view'}
                className={`rounded-full px-3 py-1.5 transition-all focus-ring ${
                  mode === 'view' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
                }`}
              >
                View
              </button>
              <button
                type="button"
                onClick={() => setMode('edit')}
                aria-pressed={mode === 'edit'}
                className={`rounded-full px-3 py-1.5 transition-all focus-ring ${
                  mode === 'edit' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
                }`}
              >
                Edit plan
              </button>
            </div>
          </div>

          {mode === 'edit' && <>
            <PlanToolbar tool={tool} onChange={setTool} />
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Place or move without dragging">
              {tool !== 'select' && (
                <button type="button" className="focus-ring rounded-lg border border-border px-3 py-1.5 text-xs"
                  onClick={() => tool === 'room'
                    ? handleDrawRoom({ x: VIEW_W / 2 - 60, y: VIEW_H / 2 - 45, w: 120, h: 90 })
                    : handlePlace(tool, selectedRoom ? selectedRoom.x + selectedRoom.w / 2 : VIEW_W / 2,
                      selectedRoom ? selectedRoom.y + selectedRoom.h / 2 : VIEW_H / 2)}>
                  {tool === 'room' ? 'Add room at plan center' : selectedRoom ? 'Place in selected room' : 'Place at plan center'}
                </button>
              )}
              {selected && [['left', -10, 0], ['right', 10, 0], ['up', 0, -10], ['down', 0, 10]].map(([label, dx, dy]) => (
                <button key={label} type="button" className="focus-ring rounded-lg border border-border px-3 py-1.5 text-xs"
                  onClick={() => nudge(dx, dy)}>Move {label}</button>
              ))}
            </div>
          </>}

          <div className="mt-4 overflow-x-auto">
            <div className="min-w-[620px]">
              <FloorPlan
                rooms={floorRooms}
                objects={floorObjects}
                climates={climates}
                pins={pins}
                readingsByObject={readingsByObject}
                now={now}
                mode={mode}
                tool={tool}
                selection={selection}
                onSelect={setSelection}
                onPlace={handlePlace}
                onDrawRoom={handleDrawRoom}
                onMove={handleMove}
              />
            </div>
          </div>

          {mode === 'edit' ? (
            <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
              Pick a tool, then tap the plan to place it. Choose <strong className="font-medium text-foreground">Room</strong> and
              drag to draw a new room. Drag any room or object to move it, or use the Move buttons with an item selected.
            </p>
          ) : (
            <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground tnum">
              {counts.measured} measured · {counts.estimated} estimated ·{' '}
              {counts.unknown + counts.offline + counts.stale} without live readings
            </p>
          )}

          <PlanLegend />
        </section>

        <aside className="min-w-0 space-y-5">
          <OutdoorCard profile={profile} />

          {selection && (
            <Inspector
              selection={selection}
              room={selectedRoom}
              object={selectedObject}
              climate={selectedRoom ? climates[selectedRoom.id] : null}
              rooms={rooms}
              floorRooms={floorRooms}
              floorObjects={floorObjects}
              readingsByObject={readingsByObject}
              now={now}
              editing={mode === 'edit'}
              onSelect={setSelection}
              onClose={() => setSelection(null)}
              onDelete={handleDelete}
              actions={actions}
            />
          )}

          <RoomList
            rooms={floorRooms}
            climates={climates}
            selection={selection}
            onSelect={setSelection}
          />

          <ComfortGuidance rooms={floorRooms} climates={climates} />
        </aside>
      </div>
    </div>
  );
}