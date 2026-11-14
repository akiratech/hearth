import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { dayTimeLabel } from '@/lib/planHelpers';
import { eventIcon, eventKindLabel } from '@/lib/eventKinds';

function MetricCompare({ label, unit, metric, roomLabel }) {
  const hasBoth = metric.before != null && metric.after != null;
  const delta = metric.delta;
  const direction = delta == null ? null : delta > 0.05 ? 'up' : delta < -0.05 ? 'down' : 'level';
  return (
    <div className="rounded-2xl bg-secondary/60 px-3 py-2.5">
      <div className="flex items-baseline justify-between">
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        <p className="text-[11.5px] text-muted-foreground tnum">
          {metric.beforeCount} before · {metric.afterCount} after
        </p>
      </div>
      {hasBoth ? (
        <>
          <p className="mt-1.5 flex items-baseline gap-2 text-[13px] tnum">
            <span className="text-muted-foreground">
              {metric.before}
              {unit}
            </span>
            <span aria-hidden="true" className="text-muted-foreground">
              →
            </span>
            <span className="font-medium">
              {metric.after}
              {unit}
            </span>
            <span
              className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-medium ${
                direction === 'up'
                  ? 'bg-[#F4E9DA] text-[#8A5E31]'
                  : direction === 'down'
                  ? 'bg-[#E5EDF2] text-[#3F5F75]'
                  : 'bg-card text-muted-foreground'
              }`}
            >
              {direction === 'level' ? 'about level' : `${delta > 0 ? '+' : ''}${delta}${unit}`}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {direction === 'up'
              ? `Higher after the change in ${roomLabel}.`
              : direction === 'down'
              ? `Lower after the change in ${roomLabel}.`
              : `Essentially unchanged in ${roomLabel}.`}
          </p>
        </>
      ) : (
        <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
          Not enough {label.toLowerCase()} readings on one side of this change to compare.
        </p>
      )}
    </div>
  );
}

export default function TimelineEventCard({ event, comparison, roomLabel }) {
  const [open, setOpen] = useState(false);
  const Icon = eventIcon(event.kind);

  return (
    <li className="relative pl-9">
      <span className="absolute left-0 top-1.5 grid h-7 w-7 place-items-center rounded-full border border-border bg-card text-muted-foreground">
        <Icon size={13} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <div className="rounded-2xl border border-border bg-card/70 p-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="text-[13.5px] font-medium leading-snug">{event.title}</p>
          <p className="text-[11.5px] text-muted-foreground tnum">{dayTimeLabel(event.occurred_at)}</p>
        </div>
        <p className="mt-1 text-[11.5px] text-muted-foreground">
          {eventKindLabel(event.kind)}
          {roomLabel ? ` · ${roomLabel}` : ' · whole home'}
        </p>
        {event.note && <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">{event.note}</p>}

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="mt-2 flex items-center gap-1 text-[11.5px] font-medium text-foreground/80 transition-colors hover:text-foreground focus-ring"
        >
          {open ? 'Hide before / after' : 'Compare readings before and after'}
          <ChevronDown
            size={13}
            aria-hidden="true"
            className={`transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {open && (
          <div className="mt-2.5 space-y-2">
            {comparison.note && (
              <p className="rounded-xl bg-secondary/70 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
                {comparison.note}
              </p>
            )}
            <MetricCompare
              label="Temperature"
              unit="°F"
              metric={comparison.temperature}
              roomLabel={comparison.target}
            />
            <MetricCompare
              label="Humidity"
              unit="%"
              metric={comparison.humidity}
              roomLabel={comparison.target}
            />
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Averages from the 45 minutes before and after, using readings that were actually
              recorded. This shows what the sensors did around the same time — it does not show
              that this change caused them.
            </p>
          </div>
        )}
      </div>
    </li>
  );
}