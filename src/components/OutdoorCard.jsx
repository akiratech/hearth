import { useHomeClock } from '@/lib/useHomeClock';
import { CloudRain, Droplets, Thermometer } from 'lucide-react';
import { ageLabel } from '@/lib/planHelpers';

export default function OutdoorCard({ profile }) {
  const now = useHomeClock();
  if (!profile) return null;
  return (
    <section className="card-soft p-5" aria-label="Outdoor conditions">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Outdoors</p>
          <p className="mt-1 font-display text-2xl leading-tight">{profile.outdoor_condition}</p>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-secondary text-muted-foreground">
          <CloudRain size={17} strokeWidth={1.7} aria-hidden="true" />
        </span>
      </div>

      <div className="mt-3 flex items-end gap-5">
        <div>
          <p className="tnum text-3xl font-medium leading-none">
            {Math.round(profile.outdoor_temp)}°
            <span className="ml-0.5 align-top text-sm text-muted-foreground">F</span>
          </p>
          <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
            <Thermometer size={11} strokeWidth={1.8} aria-hidden="true" /> outdoor temperature
          </p>
        </div>
        <div>
          <p className="tnum text-3xl font-medium leading-none">
            {Math.round(profile.outdoor_humidity)}
            <span className="text-sm text-muted-foreground">%</span>
          </p>
          <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
            <Droplets size={11} strokeWidth={1.8} aria-hidden="true" /> outdoor humidity
          </p>
        </div>
      </div>

      <p className="mt-3 border-t border-border pt-3 text-[11px] text-muted-foreground">
        Demo weather · updated {ageLabel(profile.outdoor_updated_at, now)}
      </p>
    </section>
  );
}