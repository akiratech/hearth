import { Fan, Sparkles, Wind } from 'lucide-react';

export default function ComfortGuidance({ rooms, climates }) {
  const measured = rooms
    .map((room) => ({
      room,
      state: climates[room.id]?.temperature.state,
      value: climates[room.id]?.temperature.value,
    }))
    .filter((entry) => entry.state === 'measured' && entry.value != null);

  const warmest = measured.length
    ? measured.reduce((a, b) => (b.value > a.value ? b : a))
    : null;
  const coolest = measured.length
    ? measured.reduce((a, b) => (b.value < a.value ? b : a))
    : null;
  const gap =
    warmest && coolest ? Math.round((warmest.value - coolest.value) * 10) / 10 : null;

  return (
    <section className="card-soft p-5" aria-label="What could help">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Reading the map</p>
          <h2 className="mt-1 font-display text-lg leading-tight">What could help</h2>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-white/70 text-[#0A84FF] ring-1 ring-white/80">
          <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" />
        </span>
      </div>

      <div className="mt-3 rounded-2xl bg-white/55 p-3 ring-1 ring-white/70">
        <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          <Fan size={12} strokeWidth={1.9} aria-hidden="true" /> Fans
        </p>
        {warmest && coolest && gap != null && gap >= 1 ? (
          <p className="mt-1.5 text-[12px] leading-relaxed text-foreground/90">
            <strong className="font-medium">{warmest.room.name}</strong> reads{' '}
            <span className="tnum">{Math.round(warmest.value)}°</span> against{' '}
            <span className="tnum">{Math.round(coolest.value)}°</span> in{' '}
            <strong className="font-medium">{coolest.room.name}</strong> — a{' '}
            <span className="tnum">{Math.round(gap)}°F</span> spread. A fan on the warm side, moving
            air toward the cooler side, is the usual first thing to test. Watch whether the spread
            narrows.
          </p>
        ) : warmest && coolest && gap != null ? (
          <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
            Every measured room on this floor sits within{' '}
            <span className="tnum">{Math.round(Math.abs(gap) * 10) / 10}°F</span> of the others, so
            there is no warm-to-cool split to chase right now.
          </p>
        ) : (
          <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
            Comparing rooms needs a fresh measurement in at least two of them. This floor has{' '}
            {measured.length === 1 ? 'one' : 'none'} right now.
          </p>
        )}
      </div>

      <div className="mt-2 rounded-2xl bg-white/55 p-3 ring-1 ring-white/70">
        <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          <Wind size={12} strokeWidth={1.9} aria-hidden="true" /> Purifiers and humidifiers
        </p>
        <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
          This demo measures temperature and humidity only — there is no air-quality reading, so
          nothing here can rank where a purifier would do the most. Placement still matters: they
          clean the air closest to them, so the far side of a large room gets the least of it. Open
          floor, clear of furniture and not tucked into a corner, is where most guidance starts.
        </p>
        <p className="mt-1.5 text-[11px] text-muted-foreground/80">
          General placement advice, not a result of the readings above.
        </p>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
        Colour shows where warmth sits, from cool blue to warm red, drawn only from rooms reporting
        now. This demo does not model airflow, so treat these as things worth trying rather than
        predictions.
      </p>
    </section>
  );
}