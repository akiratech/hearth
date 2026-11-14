import { useMemo, useId } from 'react';
import {buildHeatCells,heatColor} from '@/lib/heatfield';
export default function HeatLayer({rooms,objects,readingsByObject,now}) {
 const prefix=useId().replace(/:/g,'');
 const cells=useMemo(()=>buildHeatCells({rooms,objects,readingsByObject,now}),[rooms,objects,readingsByObject,now]);
 return <g pointerEvents="none" aria-hidden="true">{rooms.map((room,i)=>{
   const own=cells.filter(c=>c.roomId===room.id);if(!own.length)return null;
   const clip=`${prefix}-${i}`;
   return <g key={room.id}><defs><clipPath id={clip}><rect x={room.x+2} y={room.y+2} width={Math.max(0,room.w-4)} height={Math.max(0,room.h-4)} rx={15}/></clipPath></defs>
   <g clipPath={`url(#${clip})`}>{own.map(c=><rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={c.w} height={c.h} fill={heatColor(c.value,.65)}/>)}</g></g>;
 })}</g>;
}
