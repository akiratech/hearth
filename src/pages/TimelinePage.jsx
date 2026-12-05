import { useMemo } from 'react';
import { useHomeData } from '@/lib/HomeDataContext';
import { indexReadings } from '@/lib/planHelpers';
import { compareEvent } from '@/lib/insights';
import TimelineEventCard from '@/components/timeline/TimelineEventCard';
import LogChangeForm from '@/components/timeline/LogChangeForm';
import OutdoorCard from '@/components/OutdoorCard';

export default function TimelinePage() {
  const { rooms, objects, readings, events, profile, now, loading, actions } = useHomeData();

  const readingsByObject = useMemo(() => indexReadings(readings), [readings]);

  const roomNames = useMemo(() => {
    const map = {};
    rooms.forEach((room) => {
      map[room.id] = room.name;
    });
    return map;
  }, [rooms]);

  const comparisons = useMemo(() => {
    const map = {};
    events.forEach((event) => {
      map[event.id] = compareEvent(event, { rooms, objects, readingsByObject, now });
    });
    return map;
  }, [events, rooms, objects, readingsByObject, now]);

  const sorted = useMemo(
    () => [...events].sort((a, b) => new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime()),
    [events]
  );

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <div className="h-8 w-48 animate-pulse rounded-full bg-secondary" />
        <div className="mt-6 h-64 animate-pulse rounded-3xl bg-secondary/50" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-10 pt-6 sm:px-6 lg:pt-10">
      <header>
        <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Timeline</p>
        <h1 className="mt-1.5 font-display text-3xl leading-none sm:text-[2.4rem]">
          What changed, and what the readings did
        </h1>
        <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
          Log a moment when something changed, then compare the readings from before and after.
          These are observations from simulated sensors — not explanations of why a room behaves
          the way it does.
        </p>
      </header>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-4">
          <LogChangeForm rooms={rooms} onAdd={actions.addEvent} />

          {sorted.length ? (
            <ol className="space-y-3">
              {sorted.map((event) => (
                <TimelineEventCard
                  key={event.id}
                  event={event}
                  comparison={comparisons[event.id]}
                  roomLabel={event.room_id ? roomNames[event.room_id] || 'removed room' : null}
                />
              ))}
            </ol>
          ) : (
            <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-[12.5px] text-muted-foreground">
              Nothing logged yet. Add the first change above.
            </p>
          )}
        </div>

        <aside className="min-w-0 space-y-4">
          <OutdoorCard profile={profile} now={now} />
          <div className="rounded-2xl border border-border bg-card/70 p-4">
            <h2 className="font-display text-lg">Reading the timeline</h2>
            <ul className="mt-2 space-y-2 text-[11.5px] leading-relaxed text-muted-foreground">
              <li>Each comparison averages real readings from a 45-minute window either side.</li>
              <li>Where one side has no readings, the card says so instead of guessing.</li>
              <li>Two things happening together is not proof that one caused the other.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}