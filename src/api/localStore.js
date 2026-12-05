import { buildDemoHome } from '../lib/demoData.js';
const KEY='hearth-demo-home-v1';
const TABLES={Floor:'floors',Room:'rooms',PlanObject:'objects',Reading:'readings',HomeEvent:'events',HomeProfile:'profiles'};
const clone=value=>JSON.parse(JSON.stringify(value));
let memory;
let baseline;
const viewFor = (db) => ({ floors: db.floors, rooms: db.rooms, objects: db.objects, readings: db.readings,
  events: db.events, profile: db.profiles[0] || null });
// The persisted model is JSON; unchanged immutable subtrees need no second traversal.
function freezeTree(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  for (const child of Object.values(value)) freezeTree(child);
  return Object.freeze(value);
}

// Reuse unchanged JSON records (including large photo strings) without changing
// the saved format or splitting one recoverable write across multiple keys.
const serializedTables = new WeakMap();
const serializedRows = new WeakMap();
const tableKeys = new Set(Object.values(TABLES));
function stableJSON(value, cache, encode) {
  if (!value || typeof value !== 'object') return encode(value);
  if (!cache.has(value)) cache.set(value, encode(value));
  return cache.get(value);
}
function serializeHome(db) {
  const entries = [];
  for (const [key, value] of Object.entries(db)) {
    const encoded = tableKeys.has(key) && Array.isArray(value)
      ? stableJSON(value, serializedTables, (rows) =>
        `[${rows.map((row) => stableJSON(row, serializedRows, JSON.stringify) ?? 'null').join(',')}]`)
      : JSON.stringify(value);
    if (encoded !== undefined) entries.push(`${JSON.stringify(key)}:${encoded}`);
  }
  return `{${entries.join(',')}}`;
}
const unreadable = 'Saved demo data could not be read. No data has been changed.';
const unavailable = 'Browser storage is unavailable. Enable it or try again.';
const unsaved = 'Could not save locally. Browser storage may be full or unavailable. No data was uploaded.';
function storedValue() {
  try { return localStorage.getItem(KEY); }
  catch { throw new Error(unavailable); }
}
function commit(next) {
  let current;
  try { current = storedValue(); }
  catch { throw new Error(unsaved); }
  if (baseline !== undefined && current !== baseline) {
    throw new Error('Another tab changed the demo. Reload to see the latest version before editing again.');
  }
  const serialized = serializeHome(freezeTree(next));
  try { localStorage.setItem(KEY, serialized); }
  catch { throw new Error(unsaved); }
  baseline = serialized;
  memory = next;
}
function seed() {
  const { profile, ...home } = buildDemoHome();
  return { ...home, profiles: [{ ...profile, id: profile.id || 'home-profile' }] };
}
function read() {
  if (memory) return memory;
  const stored = storedValue();
  baseline = stored;
  if (stored === null) {
    commit(seed());
  } else {
    let value;
    try { value = JSON.parse(stored); }
    catch { throw new Error(unreadable); }
    if (!value?.floors?.length || !Object.values(TABLES).every((key) => Array.isArray(value[key]) &&
      value[key].every((row) => row && typeof (key === 'readings' ? row.object_id : row.id) === 'string'))) {
      throw new Error(unreadable);
    }
    memory = freezeTree(value);
  }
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
 resetDemo(){if (baseline === undefined) baseline = storedValue(); commit(seed());},
 async logWindowState(id, open, note = '') {
   const db = read();
   const selected = db.objects.find((object) => object.id === id);
   if (selected?.kind !== 'window') throw new Error('That window no longer exists.');
   if (Boolean(selected.window_open) === open) return;
   const now = new Date().toISOString();
   const event = { id: crypto.randomUUID(), kind: 'window', title: open ? 'Window opened' : 'Window closed',
     room_id: selected.room_id ?? null, note, occurred_at: now, created_date: now };
   commit({ ...db, objects: db.objects.map((object) => object.id === id ? { ...object, window_open: open } : object),
     events: [event, ...db.events] });
 },
 entities:Object.fromEntries(Object.entries(TABLES).map(([name,table])=>[name,entity(table)])),
 async deleteRoom(id){const db=read();const doomed=new Set(db.objects.filter(o=>o.room_id===id).map(o=>o.id));commit({...db,rooms:db.rooms.filter(r=>r.id!==id),objects:db.objects.filter(o=>!doomed.has(o.id)),readings:db.readings.filter(r=>!doomed.has(r.object_id))});},
 async deleteObject(id){const db=read();commit({...db,objects:db.objects.filter(o=>o.id!==id),readings:db.readings.filter(r=>r.object_id!==id)});},
 loadHome(){return clone(viewFor(read()));},
 snapshotHome(){return Object.freeze(viewFor(read()));},
 photos:{save:savePhoto,async read({file_uri}){if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(file_uri||''))throw new Error('Local photo unavailable.');return {signed_url:file_uri};}}
};
