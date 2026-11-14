import { HEAT_GRADIENT_CSS, TEMP_RANGE } from '@/lib/heatfield';

export default function PlanLegend() {
  return (
    <div className="mt-5 border-t border-white/70 pt-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-[220px] flex-1">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Temperature · cool to warm
          </p>
          <div
            className="mt-2 h-2.5 w-full max-w-[300px] rounded-full ring-1 ring-white/70"
            style={{ backgroundImage: HEAT_GRADIENT_CSS }}
          />
          <div className="mt-1 flex max-w-[300px] justify-between text-[10px] text-muted-foreground tnum">
            <span>{TEMP_RANGE.min}°F</span>
            <span>{(TEMP_RANGE.min + TEMP_RANGE.max) / 2}°F</span>
            <span>{TEMP_RANGE.max}°F</span>
          </div>
        </div>

        <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] text-muted-foreground">
          <li className="flex items-center gap-2">
            <span
              className="h-3.5 w-5 rounded-[5px] ring-1 ring-white/80"
              style={{ backgroundImage: HEAT_GRADIENT_CSS }}
              aria-hidden="true"
            />
            Estimated field
          </li>
          <li className="flex items-center gap-2">
            <span
              className="h-3.5 w-5 rounded-[5px] border border-dashed border-[#9DB4D6] bg-[#DCEAF6]"
              aria-hidden="true"
            />
            Estimated
          </li>
          <li className="flex items-center gap-2">
            <span
              className="h-3.5 w-5 rounded-[5px] border border-[#C6D0DC] bg-[repeating-linear-gradient(45deg,#E9EEF5_0_2px,#D8DFE9_2px_4px)]"
              aria-hidden="true"
            />
            Stale or offline
          </li>
          <li className="flex items-center gap-2">
            <span
              className="h-3.5 w-5 rounded-[5px] border border-[#CBD4E0] bg-[repeating-linear-gradient(45deg,#F2F5FA_0_2px,#E1E7F0_2px_4px)]"
              aria-hidden="true"
            />
            No sensor data
          </li>
        </ul>
      </div>
      <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
        Pins show individual simulated sensor readings. Shading is an illustrative estimate
        between at least two fresh sensors in the same room, not a measurement at every point
        or an airflow prediction. Estimates do not cross walls or floors. One-sensor rooms
        show points only; unsensed rooms stay unknown or explicitly marked as neighbour estimates.
        Room values are summaries. Select individual sensors for detail.
      </p>
    </div>
  );
}