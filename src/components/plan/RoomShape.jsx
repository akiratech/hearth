import { memo } from 'react';
import { climateAria } from '@/lib/planHelpers';
import { heatColor } from '@/lib/heatfield';

function RoomShape({ room, climate, selected, onPointerDown, onActivate }) {
  const estimated = climate.tone === 'estimated' && climate.temperature.value != null;
  const noData = climate.tone === 'unknown';
  const stale = climate.tone === 'stale' || climate.tone === 'offline';

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={climateAria(room, climate)}
      onPointerDown={(event) => onPointerDown(event, 'room', room)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onActivate({ type: 'room', id: room.id });
        }
      }}
      className="cursor-pointer"
    >
      <rect
        x={room.x}
        y={room.y}
        width={room.w}
        height={room.h}
        rx={16}
        fill={climate.tone === 'measured' ? 'rgba(255, 255, 255, 0.55)' : 'rgba(226, 233, 244, 0.8)'}
        stroke={selected ? '#0A84FF' : 'rgba(255, 255, 255, 0.92)'}
        strokeWidth={selected ? 2.6 : 1.6}
        strokeDasharray={estimated ? '8 6' : undefined}
        className="transition-[stroke,fill] duration-300"
      />

      {estimated && (
        <rect
          x={room.x}
          y={room.y}
          width={room.w}
          height={room.h}
          rx={16}
          fill={heatColor(climate.temperature.value, 0.32)}
          pointerEvents="none"
        />
      )}

      {estimated && (
        <rect
          x={room.x}
          y={room.y}
          width={room.w}
          height={room.h}
          rx={16}
          fill="url(#dotsEstimate)"
          opacity={0.5}
          pointerEvents="none"
        />
      )}

      {(noData || stale) && (
        <rect
          x={room.x}
          y={room.y}
          width={room.w}
          height={room.h}
          rx={16}
          fill="url(#hatchRooms)"
          opacity={noData ? 0.45 : 0.3}
          pointerEvents="none"
        />
      )}
    </g>
  );
}
export default memo(RoomShape);
