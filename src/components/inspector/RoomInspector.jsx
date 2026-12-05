import { useHomeClock } from '@/lib/useHomeClock';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import StateChip from '@/components/StateChip';
import PrivatePhoto from '@/components/PrivatePhoto';
import { KIND_LABEL, ageLabel, roomStatusLabel } from '@/lib/planHelpers';

function MetricRow({ label, metric, unit }) {
  const now = useHomeClock();
  const stateText = {
    measured: metric.count>1 ? `Mean of ${metric.count} sensors` : 'Sensor reading',
    estimated: 'Estimated',
    stale: 'Stale',
    offline: 'Offline',
    empty: 'No readings',
    unknown: 'No sensor',
  }[metric.state];
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border/70 py-2.5 last:border-0">
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        <p className="mt-1 text-[12px] text-muted-foreground">
          {metric.value != null ? (
            <span className="tnum">
              {metric.state === 'estimated'
                ? `From ${metric.from?.join(', ')} · ${ageLabel(metric.at, now)}`
                : metric.state === 'measured'
                ? metric.count>1 ? `${metric.min.toFixed(1)}–${metric.max.toFixed(1)}${unit} · oldest ${ageLabel(metric.at, now)}` : `Read ${ageLabel(metric.at, now)}`
                : `Last read ${ageLabel(metric.at, now)}`}
            </span>
          ) : (
            'No value available'
          )}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="tnum text-lg font-medium leading-none">
          {metric.value != null ? `${Math.round(metric.value)}${unit}` : '—'}
        </p>
        <p className="mt-1 text-[10.5px] text-muted-foreground">{stateText}</p>
      </div>
    </div>
  );
}

export default function RoomInspector({ room, climate, floorObjects, editing, onSelect, onDelete, actions }) {
  const [name, setName] = useState(room.name);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setName(room.name);
    setConfirming(false);
  }, [room.id, room.name]);

  const devices = floorObjects.filter((o) => o.room_id === room.id);

  return (
    <div>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Room</p>
          {editing ? (
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              onBlur={async () => {
                const next = name.trim();
                if (!next || next === room.name || !await actions.updateRoom(room.id, { name: next })) setName(room.name);
              }}
              aria-label="Room name"
              className="mt-1 w-full rounded-lg border border-input bg-card px-2 py-1 font-display text-xl focus-ring"
            />
          ) : (
            <h2 className="mt-1 font-display text-xl leading-tight">{room.name}</h2>
          )}
        </div>
        <StateChip state={climate.tone} label={roomStatusLabel(climate)} />
      </div>

      <div className="mt-2">
        <MetricRow label="Temperature" metric={climate.temperature} unit="°F" />
        <MetricRow label="Humidity" metric={climate.humidity} unit="%" />
      </div>

      {climate.tone === 'estimated' && (
        <p className="mt-2 rounded-xl bg-[#F7EEDC] px-3 py-2 text-[11.5px] leading-relaxed text-[#7A5F2C]">
          No sensor in this room. These values are averaged from neighbouring rooms that are
          reporting now — they are estimates, not measurements.
        </p>
      )}
      {(climate.tone === 'stale' || climate.tone === 'offline') && (
        <p className="mt-2 rounded-xl bg-secondary px-3 py-2 text-[11.5px] leading-relaxed text-muted-foreground">
          The last reading here is old enough to be unreliable, so it is not shown as live.
        </p>
      )}

      {room.photo_uri && (
        <div className="mt-3 overflow-hidden rounded-2xl border border-border">
          <PrivatePhoto fileUri={room.photo_uri} alt={`Photo of ${room.name}`} className="h-32 w-full" />
        </div>
      )}

      <div className="mt-4">
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          In this room
        </p>
        <ul className="mt-2 space-y-1">
          {devices.map((device) => (
            <li key={device.id}>
              <button
                type="button"
                onClick={() => onSelect({ type: 'object', id: device.id })}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] transition-colors hover:bg-secondary/60 focus-ring"
              >
                <span className="truncate">{device.label}</span>
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {KIND_LABEL[device.kind]}
                </span>
              </button>
            </li>
          ))}
          {!devices.length && (
            <li className="px-2 py-1.5 text-[12px] text-muted-foreground">
              Nothing placed here yet.
            </li>
          )}
        </ul>
      </div>

      {editing && (
        <div className="mt-4 border-t border-border pt-3">
          {confirming ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onDelete}
                className="rounded-full bg-destructive px-3 py-1.5 text-[11.5px] font-medium text-destructive-foreground focus-ring"
              >
                Delete room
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
              <X size={12} aria-hidden="true" /> Remove this room
            </button>
          )}
        </div>
      )}
    </div>
  );
}