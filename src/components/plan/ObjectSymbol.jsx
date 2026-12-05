import { memo } from 'react';
import { KIND_LABEL } from '@/lib/planHelpers';

const HIT = { fill: 'transparent' };

function ObjectSymbol({ object, selected, onPointerDown, onActivate }) {
  const { kind, x, y, rotation = 0 } = object;

  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotation})`}
      role="button"
      tabIndex={0}
      aria-label={`${object.label || KIND_LABEL[kind]}, ${KIND_LABEL[kind]}${
        kind === 'window' ? `, ${object.window_open ? 'open' : 'closed'}` : ''
      }`}
      onPointerDown={(event) => onPointerDown(event, 'object', object)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onActivate({ type: 'object', id: object.id });
        }
      }}
      className="cursor-pointer focus:outline-none"
    >
      <circle r={17} {...HIT} />
      {selected && (
        <circle r={19} fill="none" stroke="#33503f" strokeWidth={1.3} strokeDasharray="3 4" />
      )}
      {kind === 'window' && (
        <g>
          <rect
            x={-17}
            y={-3.5}
            width={34}
            height={7}
            rx={3.5}
            fill={object.window_open ? '#FAEFDA' : '#EDF3F5'}
            stroke={object.window_open ? '#BF8742' : '#7FA0AE'}
            strokeWidth={1.4}
          />
          <line
            x1={0}
            y1={-3.5}
            x2={0}
            y2={3.5}
            stroke={object.window_open ? '#BF8742' : '#7FA0AE'}
            strokeWidth={1}
          />
          {object.window_open && (
            <path
              d="M 14 -8 A 12 12 0 0 1 25 5"
              fill="none"
              stroke="#BF8742"
              strokeWidth={1.4}
              strokeLinecap="round"
            />
          )}
        </g>
      )}
      {kind === 'door' && (
        <g>
          <line x1={-12} y1={0} x2={12} y2={0} stroke="#A98A6E" strokeWidth={2.2} strokeLinecap="round" />
          <path d="M -12 0 A 24 24 0 0 1 12 0" fill="none" stroke="#C3AC92" strokeWidth={1.1} strokeDasharray="3 3" />
        </g>
      )}
      {kind === 'vent' && (
        <g>
          <rect x={-12} y={-7} width={24} height={14} rx={3.5} fill="#EDEAE3" stroke="#B3AA9C" strokeWidth={1.1} />
          <line x1={-6} y1={-3.5} x2={-6} y2={3.5} stroke="#8E877A" strokeWidth={1} />
          <line x1={0} y1={-3.5} x2={0} y2={3.5} stroke="#8E877A" strokeWidth={1} />
          <line x1={6} y1={-3.5} x2={6} y2={3.5} stroke="#8E877A" strokeWidth={1} />
        </g>
      )}
      {kind === 'fan' && (
        <g>
          <circle r={10} fill="#F4F2EB" stroke="#8FA79B" strokeWidth={1.2} />
          <g stroke="#5F7E6E" strokeWidth={1.4} strokeLinecap="round">
            <line x1={0} y1={0} x2={0} y2={-7} />
            <line x1={0} y1={0} x2={6} y2={3.6} />
            <line x1={0} y1={0} x2={-6} y2={3.6} />
          </g>
          <circle r={1.6} fill="#5F7E6E" />
        </g>
      )}
      {kind === 'purifier' && (
        <g>
          <rect x={-8} y={-12} width={16} height={24} rx={7} fill="#F0F5F1" stroke="#7E9A8C" strokeWidth={1.2} />
          <line x1={-3.5} y1={-5} x2={3.5} y2={-5} stroke="#7E9A8C" strokeWidth={1} strokeLinecap="round" />
          <line x1={-3.5} y1={-1} x2={3.5} y2={-1} stroke="#7E9A8C" strokeWidth={1} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}
export default memo(ObjectSymbol);
