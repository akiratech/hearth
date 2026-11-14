import {
  AirVent,
  AppWindow,
  DoorOpen,
  Droplets,
  Fan,
  Thermometer,
  Wind,
} from 'lucide-react';

const OPTIONS = [
  { kind: 'vent', icon: AirVent, hint: 'Supply or return grille' },
  { kind: 'window', icon: AppWindow, hint: 'You can mark it open or closed' },
  { kind: 'door', icon: DoorOpen, hint: 'Links two rooms' },
  { kind: 'fan', icon: Fan, hint: 'Ceiling, floor or box fan' },
  { kind: 'purifier', icon: Wind, hint: 'Purifier, humidifier or dehumidifier' },
  { kind: 'temp_sensor', icon: Thermometer, hint: 'Thermostat or remote sensor' },
  { kind: 'humidity_sensor', icon: Droplets, hint: 'Hygrometer or multi-sensor' },
];

export default function PlacementPicker({ onAdd, disabled }) {
  return (
    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
      {OPTIONS.map((option) => (
        <button
          key={option.kind}
          type="button"
          disabled={disabled}
          onClick={() => onAdd(option.kind)}
          className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3 py-2.5 text-left transition-colors hover:border-primary/40 disabled:opacity-50 focus-ring"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-secondary text-muted-foreground">
            <option.icon size={15} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-[12.5px] font-medium leading-tight">{option.kind === 'vent' ? 'Vent' : option.kind === 'window' ? 'Window' : option.kind === 'door' ? 'Door' : option.kind === 'fan' ? 'Fan' : option.kind === 'purifier' ? 'Purifier or fan unit' : option.kind === 'temp_sensor' ? 'Temperature sensor' : 'Humidity sensor'}</span>
            <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{option.hint}</span>
          </span>
        </button>
      ))}
    </div>
  );
}