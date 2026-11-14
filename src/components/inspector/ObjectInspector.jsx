import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import StateChip from '@/components/StateChip';
import PhotoSection from '@/components/inspector/PhotoSection';
import { KIND_LABEL, ageLabel, clockLabel, isSensor, readingState } from '@/lib/planHelpers';
import { SOURCE_OPTIONS } from '@/lib/deviceSources';

export default function ObjectInspector({
  object,
  floorRooms,
  readingsByObject,
  now,
  editing,
  onSelect,
  onDelete,
  actions,
}) {
  const [label, setLabel] = useState(object.label || '');
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setLabel(object.label || '');
    setConfirming(false);
  }, [object.id, object.label]);

  const sensor = isSensor(object.kind);
  const state = sensor ? readingState(object, readingsByObject[object.id], now) : null;
  const unit = object.kind === 'temp_sensor' ? '°F' : '%';

  const setWindowOpen = (open) => {
    if (!!object.window_open === open) return;
    actions.updateObject(object.id, { window_open: open });
    actions.addEvent({
      kind: 'window',
      title: open ? 'Window opened' : 'Window closed',
      room_id: object.room_id,
    });
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {KIND_LABEL[object.kind] || 'Object'}
          </p>
          {editing ? (
            <input
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              onBlur={() => {
                const next = label.trim();
                if (next && next !== object.label) actions.updateObject(object.id, { label: next });
                else setLabel(object.label || '');
              }}
              aria-label="Object name"
              className="mt-1 w-full rounded-lg border border-input bg-card px-2 py-1 font-display text-xl focus-ring"
            />
          ) : (
            <h2 className="mt-1 font-display text-xl leading-tight">{object.label || KIND_LABEL[object.kind]}</h2>
          )}
        </div>
        {state && <StateChip state={state.state} />}
      </div>

      {sensor && (
        <div className="mt-3 rounded-2xl bg-secondary/60 px-3 py-3">
          <div className="flex items-end justify-between">
            <p className="tnum text-2xl font-medium leading-none">
              {state.value != null ? `${Math.round(state.value)}${unit === '°F' ? '°' : '%'}` : '—'}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {state.state === 'measured' ? 'Measured' : state.state === 'stale' ? 'Stale reading' : state.state === 'offline' ? 'Sensor offline' : 'No readings yet'}
            </p>
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
            {state.at
              ? `Last reading at ${clockLabel(state.at)} · ${ageLabel(state.at, now)}`
              : 'This sensor has not reported any readings.'}
          </p>
          {state.state === 'stale' && (
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#8A5E31]">
              Older than 30 minutes, so it is not treated as a live value.
            </p>
          )}
        </div>
      )}

      {!sensor && (
        <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
          Placed by you. This prototype records only where it sits on the plan — it makes no
          claims about how the room actually behaves.
        </p>
      )}

      <div className="mt-3">
        <label className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground" htmlFor="object-room">
          Assigned room
        </label>
        <select
          id="object-room"
          value={object.room_id || ''}
          onChange={(event) => actions.updateObject(object.id, { room_id: event.target.value || null })}
          disabled={!editing}
          className="mt-1.5 w-full rounded-xl border border-input bg-card px-2.5 py-2 text-[12.5px] focus-ring disabled:opacity-60"
        >
          <option value="">Unassigned</option>
          {floorRooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
        {!editing && (
          <p className="mt-1 text-[11px] text-muted-foreground">
            Switch to Edit plan to reassign or move it.
          </p>
        )}
      </div>

      {object.kind === 'window' && (
        <div className="mt-4">
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Right now</p>
          <div className="mt-1.5 inline-flex items-center gap-0.5 rounded-full bg-secondary/80 p-1 text-[12px]">
            <button
              type="button"
              aria-pressed={!!object.window_open}
              onClick={() => setWindowOpen(true)}
              className={`rounded-full px-3 py-1.5 focus-ring ${
                object.window_open ? 'bg-card font-medium text-foreground shadow-sm' : 'text-muted-foreground'
              }`}
            >
              Open
            </button>
            <button
              type="button"
              aria-pressed={!object.window_open}
              onClick={() => setWindowOpen(false)}
              className={`rounded-full px-3 py-1.5 focus-ring ${
                !object.window_open ? 'bg-card font-medium text-foreground shadow-sm' : 'text-muted-foreground'
              }`}
            >
              Closed
            </button>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            Changing this adds a line to the timeline, so later readings can be compared around it.
          </p>
        </div>
      )}

      {sensor && (
        <div className="mt-4">
          <label
            htmlFor="object-source"
            className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground"
          >
            Where it comes from
          </label>
          <select
            id="object-source"
            value={object.source || 'This demo'}
            onChange={(event) => actions.updateObject(object.id, { source: event.target.value })}
            className="mt-1.5 w-full rounded-xl border border-input bg-card px-2.5 py-2 text-[12.5px] focus-ring"
          >
            {SOURCE_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
            Recorded as a label only. No account or device is connected in this demo.
          </p>
        </div>
      )}

      {object.kind === 'temp_sensor' || object.kind === 'humidity_sensor' ? (
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              actions.updateObject(object.id, {
                status: object.status === 'offline' ? 'online' : 'offline',
              })
            }
            className="rounded-full border border-border px-3 py-1.5 text-[11.5px] text-muted-foreground transition-colors hover:text-foreground focus-ring"
          >
            Simulate {object.status === 'offline' ? 'reconnect' : 'going offline'}
          </button>
        </div>
      ) : null}

      <PhotoSection object={object} rooms={floorRooms} actions={actions} />

      {editing && (
        <div className="mt-4 border-t border-border pt-3">
          {confirming ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onDelete}
                className="rounded-full bg-destructive px-3 py-1.5 text-[11.5px] font-medium text-destructive-foreground focus-ring"
              >
                Delete {KIND_LABEL[object.kind]?.toLowerCase() || 'object'}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="text-[11.5px] text-muted-foreground focus-ring"
              >
                Keep
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="flex items-center gap-1 text-[11.5px] text-muted-foreground transition-colors hover:text-destructive focus-ring"
            >
              <X size={12} aria-hidden="true" /> Remove from the plan
            </button>
          )}
        </div>
      )}

    </div>
  );
}