import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Map } from 'lucide-react';
import { useHomeData } from '@/lib/HomeDataContext';
import { KIND_LABEL } from '@/lib/planHelpers';
import { spotInRoom } from '@/lib/placement';
import RoomPhotoField from '@/components/setup/RoomPhotoField';
import PlacementPicker from '@/components/setup/PlacementPicker';
import AddedItemsList from '@/components/setup/AddedItemsList';

const STEPS = ['Room', 'Photo', 'What you saw'];

export default function SetupPage() {
  const { floors, rooms, loading, actions } = useHomeData();
  const [step, setStep] = useState(0);
  const [floorId, setFloorId] = useState(null);
  const [roomId, setRoomId] = useState(null);
  const [added, setAdded] = useState([]);
  const [busy, setBusy] = useState(false);
  const [finishedRoom, setFinishedRoom] = useState(null);

  useEffect(() => {
    if (!floorId && floors.length) setFloorId(floors[0].id);
  }, [floors, floorId]);

  const floorRooms = useMemo(
    () => rooms.filter((room) => room.floor_id === floorId),
    [rooms, floorId]
  );
  const room = rooms.find((item) => item.id === roomId) || null;

  const addKind = async (kind) => {
    if (!room || busy) return;
    setBusy(true);
    const spot = spotInRoom(room, added.length);
    const created = await actions.addObject({
      floor_id: room.floor_id,
      room_id: room.id,
      kind,
      label: KIND_LABEL[kind],
      x: spot.x,
      y: spot.y,
      window_open: false,
    });
    if (created) setAdded((current) => [...current, created]);
    setBusy(false);
  };

  const toggleWindow = (item, open) => {
    if (!!item.window_open === open) return;
    actions.updateObject(item.id, { window_open: open });
    actions.addEvent({
      kind: 'window',
      title: open ? 'Window opened' : 'Window closed',
      room_id: item.room_id,
      note: 'Marked while setting up from a photo.',
    });
    setAdded((current) =>
      current.map((entry) => (entry.id === item.id ? { ...entry, window_open: open } : entry))
    );
  };

  const removeItem = async (item) => {
    await actions.deleteObject(item.id);
    setAdded((current) => current.filter((entry) => entry.id !== item.id));
  };

  const savePhoto = async (fileUri) => {
    await actions.updateRoom(room.id, { photo_uri: fileUri, photo_confirmed: true });
    setStep(2);
  };

  const startAnotherRoom = () => {
    setFinishedRoom(room?.name || null);
    setStep(0);
    setRoomId(null);
    setAdded([]);
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <div className="h-8 w-56 animate-pulse rounded-full bg-secondary" />
        <div className="mt-6 card-soft h-64 animate-pulse bg-secondary/40" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-12 pt-6 sm:px-6 lg:pt-10">
      <header>
        <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Photo setup</p>
        <h1 className="mt-1.5 font-display text-3xl leading-none sm:text-[2.6rem]">Build the plan from your rooms</h1>
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          Walk one room at a time: photograph it, then mark the vents, windows, doors and devices you
          can see. Everything you add appears on the map, ready to drag into place.
        </p>
      </header>

      <ol className="mt-5 flex flex-wrap items-center gap-1.5 text-[11.5px]">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 ${
              index === step
                ? 'bg-primary text-primary-foreground'
                : index < step
                ? 'bg-secondary text-foreground'
                : 'bg-secondary/60 text-muted-foreground'
            }`}
          >
            <span className="tnum">{index + 1}</span>
            <span>{label}</span>
          </li>
        ))}
      </ol>

      <section className="card-soft mt-4 p-5 sm:p-6">
        {step === 0 && (
          <div>
            <h2 className="font-display text-xl leading-snug">Which room are you in?</h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
              {finishedRoom
                ? `${finishedRoom} is saved. Pick the next room whenever you are ready.`
                : 'Choose the floor, then the room you want to set up.'}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {floors.map((floor) => (
                <button
                  key={floor.id}
                  type="button"
                  aria-pressed={floor.id === floorId}
                  onClick={() => {
                    setFloorId(floor.id);
                    setRoomId(null);
                  }}
                  className={`rounded-full border px-3 py-1.5 text-[12px] transition-colors focus-ring ${
                    floor.id === floorId
                      ? 'border-transparent bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {floor.name}
                </button>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {floorRooms.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === roomId}
                  onClick={() => setRoomId(item.id)}
                  className={`rounded-2xl border px-3 py-2.5 text-left text-[12.5px] transition-colors focus-ring ${
                    item.id === roomId
                      ? 'border-primary bg-secondary font-medium'
                      : 'border-border bg-card hover:border-primary/30'
                  }`}
                >
                  <span className="block truncate">{item.name}</span>
                  {item.photo_uri && (
                    <span className="mt-0.5 block text-[10.5px] text-muted-foreground">Photo saved</span>
                  )}
                </button>
              ))}
            </div>

            {!floorRooms.length && (
              <p className="mt-3 rounded-2xl bg-secondary/60 px-3 py-3 text-[11.5px] leading-relaxed text-muted-foreground">
                This floor has no rooms yet. Draw them on the{' '}
                <Link to="/" className="font-medium text-foreground underline">
                  map
                </Link>{' '}
                first, then come back here.
              </p>
            )}
          </div>
        )}

        {step === 1 && room && (
          <div>
            <h2 className="font-display text-xl leading-snug">A photo of {room.name}</h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
              Stand where you can see the walls, then photograph the room. It stays with the room as
              a reference — the next step is where you tell us what is in it.
            </p>
            <div className="mt-4">
              <RoomPhotoField room={room} onUploaded={savePhoto} />
            </div>
          </div>
        )}

        {step === 2 && room && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-xl leading-snug">What did you see in {room.name}?</h2>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                  Tap each thing once. Mark windows open or closed as they are right now — that is
                  logged on the timeline.
                </p>
              </div>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] text-muted-foreground tnum">
                {added.length} added
              </span>
            </div>

            <div className="mt-4">
              <PlacementPicker onAdd={addKind} disabled={busy} />
            </div>

            <div className="mt-4 border-t border-border pt-3">
              <AddedItemsList items={added} onToggleWindow={toggleWindow} onRemove={removeItem} />
            </div>

            <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
              Items land roughly in place. Open the map, choose{' '}
              <strong className="font-medium text-foreground">Edit plan</strong>, and drag each one to
              where it really is.
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground focus-ring"
            >
              <ArrowLeft size={13} aria-hidden="true" /> Back
            </button>
          )}

          {step === 0 && (
            <button
              type="button"
              disabled={!room}
              onClick={() => setStep(1)}
              className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-opacity disabled:opacity-40 focus-ring"
            >
              Continue <ArrowRight size={13} aria-hidden="true" />
            </button>
          )}

          {step === 1 && (
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded-full border border-border px-3.5 py-2 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground focus-ring"
            >
              Skip the photo
            </button>
          )}

          {step === 2 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={startAnotherRoom}
                className="flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground focus-ring"
              >
                <Check size={13} aria-hidden="true" /> Done with this room
              </button>
              <Link
                to="/"
                className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground focus-ring"
              >
                <Map size={13} aria-hidden="true" /> See it on the map
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}