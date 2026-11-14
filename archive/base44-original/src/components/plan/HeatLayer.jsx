import { useMemo } from 'react';
import { buildHeatCells, heatColor } from '@/lib/heatfield';

export default function HeatLayer({ rooms, objects, climates, readingsByObject, now }) {
  const measuredRooms = useMemo(
    () => rooms.filter((room) => climates[room.id]?.temperature.state === 'measured'),
    [rooms, climates]
  );

  const cells = useMemo(
    () => buildHeatCells({ rooms: measuredRooms, objects, readingsByObject, now }),
    [measuredRooms, objects, readingsByObject, now]
  );

  if (!measuredRooms.length || !cells.length) return null;

  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <filter id="heatBlur" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation={16} />
        </filter>
        <clipPath id="heatClip">
          {measuredRooms.map((room) => (
            <rect
              key={room.id}
              x={room.x + 2}
              y={room.y + 2}
              width={Math.max(0, room.w - 4)}
              height={Math.max(0, room.h - 4)}
              rx={15}
            />
          ))}
        </clipPath>
      </defs>

      <g clipPath="url(#heatClip)">
        <g filter="url(#heatBlur)">
          {cells.map((cell) => (
            <rect
              key={`${cell.x}-${cell.y}`}
              x={cell.x}
              y={cell.y}
              width={cell.w}
              height={cell.h}
              fill={heatColor(cell.value)}
            />
          ))}
        </g>
      </g>
    </g>
  );
}