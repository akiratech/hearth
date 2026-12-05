import { memo, useMemo, useId } from 'react';
import {buildHeatCells,heatColor} from '@/lib/heatfield';
function HeatLayer({rooms,objects,readingsByObject,now,hiddenRoomId}) {
 const prefix=useId().replace(/:/g,'');
 const byRoom = useMemo(() => {
   const groups = new Map();
   for (const cell of buildHeatCells({rooms,objects,readingsByObject,now})) {
     if (!groups.has(cell.roomId)) groups.set(cell.roomId, []);
     groups.get(cell.roomId).push({...cell, fill:heatColor(cell.value,.65)});
   }
   return groups;
 }, [rooms,objects,readingsByObject,now]);
 return <g pointerEvents="none" aria-hidden="true">{rooms.map((room,i)=>{
   const own=byRoom.get(room.id);if(!own?.length || room.id===hiddenRoomId)return null;
   const clip=`${prefix}-${i}`;
   return <g key={room.id}><defs><clipPath id={clip}><rect x={room.x+2} y={room.y+2} width={Math.max(0,room.w-4)} height={Math.max(0,room.h-4)} rx={15}/></clipPath></defs>
   <g clipPath={`url(#${clip})`}>{own.map(c=><rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={c.w} height={c.h} fill={c.fill}/>)}</g></g>;
 })}</g>;
}

export default memo(HeatLayer);
