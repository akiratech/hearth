import {
  AppWindow,
  DoorOpen,
  Droplets,
  Fan,
  MousePointer2,
  Square,
  Thermometer,
  Wind,
  AirVent,
} from 'lucide-react';

const tools = [
  { id: 'select', label: 'Select', icon: MousePointer2 },
  { id: 'room', label: 'Room', icon: Square },
  { id: 'window', label: 'Window', icon: AppWindow },
  { id: 'door', label: 'Door', icon: DoorOpen },
  { id: 'vent', label: 'Vent', icon: AirVent },
  { id: 'temp_sensor', label: 'Temp sensor', icon: Thermometer },
  { id: 'humidity_sensor', label: 'Humidity sensor', icon: Droplets },
  { id: 'fan', label: 'Fan', icon: Fan },
  { id: 'purifier', label: 'Purifier', icon: Wind },
];

export default function PlanToolbar({ tool, onChange }) {
  return (
    <div className="mt-4 -mx-1 overflow-x-auto pb-1">
      <div className="flex items-center gap-1.5 px-1" role="group" aria-label="Plan tools">
        {tools.map((item, index) => {
          const active = tool === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-[12.5px] transition-colors focus-ring ${
                active
                  ? 'border-transparent bg-primary text-primary-foreground shadow-sm'
                  : 'border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground'
              } ${index === 1 ? 'ml-1' : ''}`}
            >
              <item.icon size={14} strokeWidth={1.8} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}