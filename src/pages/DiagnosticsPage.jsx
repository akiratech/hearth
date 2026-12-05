import { useMemo, useState } from 'react';
import { useReadingClock } from '@/lib/useHomeClock';
import { useHomeData } from '@/lib/HomeDataContext';
import { indexReadings, isSensor } from '@/lib/planHelpers';
import { floorSpread, sensorAudit } from '@/lib/insights';
import DeviceChart from '@/components/diagnostics/DeviceChart';
import StateChip from '@/components/StateChip';

const EMPTY_READINGS = [];

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 px-3.5 py-3">
      <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="mt-1 tnum text-2xl font-medium leading-none">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function DiagnosticsPage() {
  const { floors, rooms, objects, readings, loading } = useHomeData();
  const readingsByObject = useMemo(() => indexReadings(readings), [readings]);
  const now = useReadingClock(readingsByObject);
  const [selectedId, setSelectedId] = useState(null);
  const [floorId, setFloorId] = useState(null);

  const audit = useMemo(
    () => sensorAudit({ rooms, objects, readingsByObject, now }),
    [rooms, objects, readingsByObject, now]
  );

  const counts = useMemo(() => {
    const tally = { measured: 0, stale: 0, offline: 0, empty: 0 };
    audit.forEach((row) => {
      tally[row.state.state] = (tally[row.state.state] || 0) + 1;
    });
    const sensors = objects.filter((object) => isSensor(object.kind)).length;
    const roomsWithOwnSensor = new Set(
      objects.filter((object) => isSensor(object.kind) && object.room_id).map((object) => object.room_id)
    );
    return {
      ...tally,
      sensors,
      withoutOwnSensor: rooms.length - roomsWithOwnSensor.size,
      flagged: audit.filter((row) => row.flagged).length,
    };
  }, [audit, objects, rooms]);

  const activeFloor = floors.find((floor) => floor.id === floorId) || floors[0] || null;

  const spread = useMemo(
    () => (activeFloor ? floorSpread({ floorId: activeFloor.id, rooms, objects, readingsByObject, now }) : []),
    [activeFloor, rooms, objects, readingsByObject, now]
  );

  const selected = audit.find((row) => row.device.id === selectedId) || audit[0] || null;

  const selectedReadings = selected ? readingsByObject[selected.device.id] || EMPTY_READINGS : EMPTY_READINGS;

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <div className="h-8 w-56 animate-pulse rounded-full bg-secondary" />
        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="h-20 animate-pulse rounded-2xl bg-secondary/50" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-6 sm:px-6 lg:pt-10">
      <header>
        <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Diagnostics</p>
        <h1 className="mt-1.5 font-display text-3xl leading-none sm:text-[2.4rem]">
          The detail behind the colours
        </h1>
        <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
          Every sensor, what it is reporting, and where its reading sits next to the others on the
          same floor. Differences are worth a look — they are not proof of a draft, a leak or a
          broken sensor.
        </p>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Sensors" value={counts.sensors} hint="placed on the plan" />
        <Stat
          label="Reporting now"
          value={counts.measured || 0}
          hint={`${counts.stale || 0} stale · ${counts.offline || 0} offline`}
        />
        <Stat label="Rooms without a sensor" value={counts.withoutOwnSensor} hint="shown as estimated or unknown" />
        <Stat label="Worth a look" value={counts.flagged} hint="reading differs from its floor" />
      </div>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="card-soft min-w-0 p-5" aria-label="Sensor check">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-xl">Sensor check</h2>
            <span className="text-[11px] text-muted-foreground">{audit.length} sensors</span>
          </div>

          <ul className="mt-3 divide-y divide-border/70">
            {audit.map((row) => {
              const active = selected && selected.device.id === row.device.id;
              const unit = row.device.kind === 'temp_sensor' ? '°F' : '%';
              return (
                <li key={row.device.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(row.device.id)}
                    aria-current={active ? 'true' : undefined}
                    className={`w-full rounded-xl px-2 py-2.5 text-left transition-colors focus-ring ${
                      active ? 'bg-secondary/70' : 'hover:bg-secondary/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-medium">
                          {row.device.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-muted-foreground">
                          {row.room?.name || 'Unassigned'}
                        </span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="tnum text-[13px] font-medium">
                          {row.state.value != null ? `${Math.round(row.state.value)}${unit}` : '—'}
                        </span>
                        <StateChip state={row.state.state} />
                      </span>
                    </div>
                    {row.comparable && (
                      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground tnum">
                        {row.flagged ? (
                          <span className="text-[#8A5E31]">
                            Reads {Math.abs(row.diff)}
                            {unit} {row.diff > 0 ? 'above' : 'below'} the other sensors on this floor
                            ({Math.round(row.floorMedian)}
                            {unit}). Worth checking where it sits.
                          </span>
                        ) : (
                          <>
                            {row.diff === 0 ? 'In line' : `${Math.abs(row.diff)}${unit} ${row.diff > 0 ? 'above' : 'below'}`} the
                            other sensors on this floor.
                          </>
                        )}
                      </p>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <p className="mt-3 border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground">
            A sensor near a window, an exterior wall or a vent can read differently from the rest of
            the room. This page compares readings only; it cannot tell you which cause applies, or
            judge whether a sensor is accurate.
          </p>
        </section>

        <aside className="min-w-0 space-y-5">
          {selected && (
            <section className="card-soft p-5" aria-label="Sensor history">
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Recent readings
              </p>
              <h2 className="mt-1 font-display text-lg leading-tight">{selected.device.label}</h2>
              <p className="mt-1 text-[11.5px] text-muted-foreground">
                {selected.room?.name || 'Unassigned'} ·{' '}
                {selected.device.kind === 'temp_sensor' ? 'temperature °F' : 'humidity %'}
              </p>
              <div className="mt-3">
                <DeviceChart
                  readings={selectedReadings}
                  median={selected.floorMedian}
                  unit={selected.device.kind === 'temp_sensor' ? '°' : '%'}
                />
              </div>
            </section>
          )}

          <section className="card-soft p-5" aria-label="Room spread">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-lg">Spread on this floor</h2>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {floors.map((floor) => (
                <button
                  key={floor.id}
                  type="button"
                  onClick={() => setFloorId(floor.id)}
                  aria-pressed={activeFloor?.id === floor.id}
                  className={`rounded-full px-2.5 py-1 text-[11px] transition-colors focus-ring ${
                    activeFloor?.id === floor.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground'
                  }`}
                >
                  {floor.name}
                </button>
              ))}
            </div>

            {spread.length ? (
              <ul className="mt-3 space-y-2">
                {spread.map((row) => {
                  const width = Math.min(100, Math.abs(row.diff || 0) * 22 + 6);
                  return (
                    <li key={row.room.id}>
                      <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
                        <span className="truncate">{row.room.name}</span>
                        <span className="tnum text-muted-foreground">
                          {Math.round(row.value)}°F
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-secondary">
                        <div
                          className="h-1.5 rounded-full bg-[#9AAE95]"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
                No fresh temperature readings on this floor, so there is nothing to compare.
              </p>
            )}
            <p className="mt-3 border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground">
              Bars show each room&rsquo;s measured temperature. Rooms without their own sensor are
              left out rather than filled with a guess.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}