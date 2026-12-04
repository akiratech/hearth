import { buildDemoHome } from '../lib/demoData.js';
const KEY='hearth-demo-home-v1';
const TABLES={Floor:'floors',Room:'rooms',PlanObject:'objects',Reading:'readings',HomeEvent:'events',HomeProfile:'profiles'};
const clone=value=>JSON.parse(JSON.stringify(value));
let memory;
function commit(next){
 try{localStorage.setItem(KEY,JSON.stringify(next));}catch{throw new Error('Could not save locally. Browser storage may be full or unavailable. No data was uploaded.');}
 memory=next;
}
function read(){
 if(memory)return memory;
 const stored=localStorage.getItem(KEY);
 if(stored){let value;try{value=JSON.parse(stored);}catch{value=null;}if(!value||!Object.values(TABLES).every(key=>Array.isArray(value[key])))throw new Error('Saved demo data could not be read. Clear site storage to reset.');memory=value;}
 else{const home=buildDemoHome();const next={...home,profiles:[{id:'home-profile',...home.profile}]};delete next.profile;commit(next);}
 return memory;
}
function matches(record,filter){return Object.entries(filter).every(([key,value])=>value&&typeof value==='object'&&'$in' in value?value.$in.includes(record[key]):record[key]===value);}
function entity(table){return {
 async create(payload){const record={...payload,id:crypto.randomUUID(),created_date:new Date().toISOString()};const db=read();commit({...db,[table]:[...db[table],record]});return clone(record);},
 async update(id,patch){const db=read();if(!db[table].some(row=>row.id===id))throw new Error('That item no longer exists.');const rows=db[table].map(row=>row.id===id?{...row,...patch,id}:row);commit({...db,[table]:rows});return clone(rows.find(row=>row.id===id));},
 async delete(id){const db=read();commit({...db,[table]:db[table].filter(row=>row.id!==id)});},
 async deleteMany(filter){const db=read();commit({...db,[table]:db[table].filter(row=>!matches(row,filter))});}
};}
async function savePhoto({file}){
 if(!file||!/^image\/(jpeg|png|webp)$/.test(file.type))throw new Error('Choose a JPEG, PNG or WebP image.');
 if(file.size>10*1024*1024)throw new Error('Choose an image smaller than 10 MB.');
 const bitmap=await createImageBitmap(file);
 try{const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);const data=canvas.toDataURL('image/jpeg',0.75);if(data.length>900000)throw new Error('Photo too large for local storage. Choose a smaller photo.');return {file_uri:data};}finally{bitmap.close();}
}
export const localStore={
 resetDemo(){const home=buildDemoHome();const next={...home,profiles:[{id:"home-profile",...home.profile}]};delete next.profile;commit(next);},
 entities:Object.fromEntries(Object.entries(TABLES).map(([name,table])=>[name,entity(table)])),
 async deleteRoom(id){const db=read();const doomed=new Set(db.objects.filter(o=>o.room_id===id).map(o=>o.id));commit({...db,rooms:db.rooms.filter(r=>r.id!==id),objects:db.objects.filter(o=>!doomed.has(o.id)),readings:db.readings.filter(r=>!doomed.has(r.object_id))});},
 async deleteObject(id){const db=read();commit({...db,objects:db.objects.filter(o=>o.id!==id),readings:db.readings.filter(r=>r.object_id!==id)});},
 loadHome(){const db=read();return clone({floors:db.floors,rooms:db.rooms,objects:db.objects,readings:db.readings,events:db.events,profile:db.profiles[0]||null});},
 photos:{save:savePhoto,async read({file_uri}){if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(file_uri||''))throw new Error('Local photo unavailable.');return {signed_url:file_uri};}}
};
