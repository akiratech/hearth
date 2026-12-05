import { useHomeClock } from '@/lib/useHomeClock';
import { memo } from 'react';
import { pinAria, shortAge } from '@/lib/planHelpers';

function PinAge({ pin }) {
  const now = useHomeClock();
  return pin.state === 'stale' ? `stale ${shortAge(pin.at, now)}` : shortAge(pin.at, now);
}

function SensorPin({ device, pin, selected, onPointerDown, onActivate }) {
  return (
    <g
      transform={`translate(${device.x} ${device.y})`}
      role="button"
      tabIndex={0}
      aria-label={pinAria(device, pin)}
      onPointerDown={(event) => onPointerDown(event, 'object', device)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onActivate({ type: 'object', id: device.id });
        }
      }}
      className="cursor-pointer focus:outline-none"
    >
      {selected && (
        <circle r={31} fill="none" stroke="#33503f" strokeWidth={1.4} strokeDasharray="3 4" />
      )}
      <g filter="url(#pinShadow)">
        <circle
          r={25}
          fill={pin.fill}
          stroke={pin.ring}
          strokeWidth={2}
          strokeDasharray={pin.dashed ? '5 4' : undefined}
        />
      </g>
      <text
        textAnchor="middle"
        y={6}
        fontSize={17}
        fontWeight={600}
        fill={pin.textColor}
        className="tnum"
        pointerEvents="none"
      >
        {pin.text}
      </text>
      <circle cx={19} cy={-19} r={4.5} fill={pin.dot} stroke={pin.fill} strokeWidth={2} />
      <text
        textAnchor="middle"
        y={41}
        fontSize={11}
        fill="#6C756E"
        className="tnum"
        pointerEvents="none"
      >
        {pin.state === 'measured' || pin.state === 'stale' ? <PinAge pin={pin} /> : pin.caption}
      </text>
    </g>
  );
}
export default memo(SensorPin);
