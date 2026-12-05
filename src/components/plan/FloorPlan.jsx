import { useCallback, useMemo, useRef, useState } from 'react';
import { VIEW_H, VIEW_W, isSensor } from '@/lib/planHelpers';
import RoomShape from '@/components/plan/RoomShape';
import RoomLabel from '@/components/plan/RoomLabel';
import HeatLayer from '@/components/plan/HeatLayer';
import ObjectSymbol from '@/components/plan/ObjectSymbol';
import SensorPin from '@/components/plan/SensorPin';

export default function FloorPlan({
  rooms,
  objects,
  climates,
  pins,
  readingsByObject,
  now,
  mode,
  tool,
  selection,
  onSelect,
  onPlace,
  onDrawRoom,
  onMove,
}) {
  const svgRef = useRef(null);
  const [draft, setDraft] = useState(null);
  const [drag, setDrag] = useState(null);

  const toPoint = useCallback((event) => {
    const rect = svgRef.current.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }, []);

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const handleBackgroundDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const point = toPoint(event);
    if (mode !== 'edit') {
      onSelect(null);
      return;
    }
    if (tool === 'room') {
      setDraft({ x0: point.x, y0: point.y, x1: point.x, y1: point.y });
      return;
    }
    if (tool !== 'select') {
      onPlace(tool, point.x, point.y);
      return;
    }
    onSelect(null);
  };

  const handlePointerMove = (event) => {
    if (!draft && !drag) return;
    const point = toPoint(event);
    if (draft) {
      setDraft({ ...draft, x1: point.x, y1: point.y });
      return;
    }
    if (drag.type === 'room') {
      setDrag({
        ...drag,
        moved: true,
        x: clamp(point.x - drag.offsetX, 0, VIEW_W - drag.w),
        y: clamp(point.y - drag.offsetY, 0, VIEW_H - drag.h),
      });
    } else {
      setDrag({
        ...drag,
        moved: true,
        x: clamp(point.x, 16, VIEW_W - 16),
        y: clamp(point.y, 16, VIEW_H - 16),
      });
    }
  };

  const handlePointerUp = () => {
    if (draft) {
      const rect = {
        x: Math.min(draft.x0, draft.x1),
        y: Math.min(draft.y0, draft.y1),
        w: Math.abs(draft.x1 - draft.x0),
        h: Math.abs(draft.y1 - draft.y0),
      };
      setDraft(null);
      if (rect.w > 80 && rect.h > 70) {
        onDrawRoom({
          x: Math.round(rect.x),
          y: Math.round(rect.y),
          w: Math.round(rect.w),
          h: Math.round(rect.h),
        });
      }
      return;
    }
    if (!drag) return;
    if (drag.moved) {
      onMove(drag.type, drag.id, { x: Math.round(drag.x), y: Math.round(drag.y) });
    }
    setDrag(null);
  };

  const startDrag = useCallback((event, type, item) => {
    if (mode === 'edit' && tool !== 'select') return; // let the plan place the new element
    event.stopPropagation();
    onSelect({ type, id: item.id });
    if (mode !== 'edit') return;
    const point = toPoint(event);
    if (type === 'room') {
      setDrag({
        type,
        id: item.id,
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h,
        offsetX: point.x - item.x,
        offsetY: point.y - item.y,
        moved: false,
      });
    } else {
      setDrag({
        type,
        id: item.id,
        x: item.x,
        y: item.y,
        w: 0,
        h: 0,
        offsetX: 0,
        offsetY: 0,
        moved: false,
      });
    }
  }, [mode, tool, onSelect, toPoint]);

  const roomDrag = drag?.type === 'room' ? drag : null;
  const objectDrag = drag?.type === 'object' ? drag : null;
  const visibleRooms = useMemo(() => roomDrag?.moved ? rooms.map((room) =>
    roomDrag.id === room.id ? { ...room, x: roomDrag.x, y: roomDrag.y } : room
  ) : rooms, [rooms, roomDrag]);
  const visibleObjects = useMemo(() => objectDrag?.moved ? objects.map((object) =>
    objectDrag.id === object.id ? { ...object, x: objectDrag.x, y: objectDrag.y } : object
  ) : objects, [objects, objectDrag]);
  const draggedObject = objectDrag?.moved ? objects.find((object) => object.id === objectDrag.id) : null;
  const hiddenHeatRoom = roomDrag?.moved ? roomDrag.id :
    draggedObject?.kind === 'temp_sensor' ? draggedObject.room_id : null;

  const draftRect = draft
    ? {
        x: Math.min(draft.x0, draft.x1),
        y: Math.min(draft.y0, draft.y1),
        w: Math.abs(draft.x1 - draft.x0),
        h: Math.abs(draft.y1 - draft.y0),
      }
    : null;

  const isSelected = (type, id) => selection?.type === type && selection.id === id;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className="plan-svg w-full touch-none select-none"
      role="group"
      aria-label="Floor plan"
      onPointerDown={handleBackgroundDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <defs>
        <pattern id="hatchRooms" width="9" height="9" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="9" stroke="#B9C6D6" strokeWidth="1.1" />
        </pattern>
        <pattern id="dotsEstimate" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#FFFFFF" opacity="0.85" />
        </pattern>
        <linearGradient id="planBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FCFDFF" />
          <stop offset="100%" stopColor="#E7EFF9" />
        </linearGradient>
        <filter id="pinShadow" x="-60%" y="-60%" width="220%" height="220%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="2.2" floodColor="#1B2A3D" floodOpacity="0.18" />
        </filter>
      </defs>

      <rect x="0" y="0" width={VIEW_W} height={VIEW_H} rx="20" fill="url(#planBg)" />
      <rect
        x="16"
        y="16"
        width={VIEW_W - 32}
        height={VIEW_H - 32}
        rx="16"
        fill="none"
        stroke="rgba(255, 255, 255, 0.9)"
        strokeWidth="2.5"
      />

      {visibleRooms.map((room) => (
        <RoomShape
          key={room.id}
          room={room}
          climate={climates[room.id]}
          selected={isSelected('room', room.id)}
          onPointerDown={startDrag}
          onActivate={onSelect}
        />
      ))}

      <HeatLayer
        rooms={rooms}
        objects={objects}
        hiddenRoomId={hiddenHeatRoom}
        readingsByObject={readingsByObject}
        now={now}
      />

      {visibleRooms.map((room) => (
        <RoomLabel key={`label-${room.id}`} room={room} climate={climates[room.id]} />
      ))}

      {visibleObjects
        .filter((object) => !isSensor(object.kind))
        .map((object) => (
          <ObjectSymbol
            key={object.id}
            object={object}
            selected={isSelected('object', object.id)}
            onPointerDown={startDrag}
            onActivate={onSelect}
          />
        ))}

      {visibleObjects
        .filter((object) => isSensor(object.kind) && pins[object.id])
        .map((object) => (
          <SensorPin
            key={object.id}
            device={object}
            pin={pins[object.id]}
            selected={isSelected('object', object.id)}
            onPointerDown={startDrag}
            onActivate={onSelect}
          />
        ))}

      {draftRect && (
        <rect
          x={draftRect.x}
          y={draftRect.y}
          width={draftRect.w}
          height={draftRect.h}
          rx={12}
          fill="#33503f14"
          stroke="#33503f"
          strokeWidth={1.6}
          strokeDasharray="7 5"
          pointerEvents="none"
        />
      )}
    </svg>
  );
}