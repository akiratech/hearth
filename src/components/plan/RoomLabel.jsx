import { memo } from 'react';
import { roomValueText } from '@/lib/planHelpers';

function RoomLabel({ room, climate }) {
  if (!climate) return null;
  const labelY = room.h > 120 ? room.y + 30 : room.y + room.h / 2;

  return (
    <g pointerEvents="none">
      <text
        x={room.x + 16}
        y={labelY}
        fontSize={16}
        fontWeight={600}
        fill="#0B1220"
        stroke="#FFFFFF"
        strokeWidth={3}
        strokeOpacity={0.55}
        paintOrder="stroke"
        style={{ letterSpacing: '-0.012em' }}
      >
        {room.name}
      </text>
      {room.h > 120 && (
        <text
          x={room.x + 16}
          y={labelY + 21}
          fontSize={13}
          fill="#26303C"
          stroke="#FFFFFF"
          strokeWidth={3}
          strokeOpacity={0.5}
          paintOrder="stroke"
          className="tnum"
        >
          {roomValueText(climate)}
        </text>
      )}
    </g>
  );
}
export default memo(RoomLabel);
