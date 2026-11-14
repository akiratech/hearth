import StateChip from '@/components/StateChip';
import { roomStatusLabel, roomValueText } from '@/lib/planHelpers';
import { heatColor } from '@/lib/heatfield';

export default function RoomList({ rooms, climates, selection, onSelect, now }) {
  return (
    <section className="card-soft p-5" aria-label="Rooms on this floor">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl">Rooms</h2>
        <span className="text-[11px] text-muted-foreground tnum">{rooms.length}</span>
      </div>
      <ul className="mt-3 divide-y divide-border/70">
        {rooms.map((room) => {
          const climate = climates[room.id];
          const active = selection?.type === 'room' && selection.id === room.id;
          return (
            <li key={room.id}>
              <button
                type="button"
                onClick={() => onSelect({ type: 'room', id: room.id })}
                aria-current={active ? 'true' : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors focus-ring ${
                  active ? 'bg-secondary/70' : 'hover:bg-secondary/40'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/80"
                  style={{
                    backgroundColor:
                      climate.temperature.value != null
                        ? heatColor(climate.temperature.value, climate.tone === 'measured' ? 1 : 0.45)
                        : 'transparent',
                    boxShadow: 'inset 0 0 0 1px rgba(20,40,70,0.12)',
                  }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{room.name}</span>
                  <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground tnum">
                    {roomValueText(climate, now)}
                  </span>
                </span>
                <StateChip state={climate.tone} label={roomStatusLabel(climate)} />
              </button>
            </li>
          );
        })}
        {!rooms.length && (
          <li className="px-2 py-6 text-center text-[12.5px] text-muted-foreground">
            No rooms on this floor yet.
          </li>
        )}
      </ul>
    </section>
  );
}