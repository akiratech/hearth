// Fictional demo home used by this prototype. Every value below is invented.

const iso = (ms) => new Date(ms).toISOString();
const MIN = 60 * 1000;

const floors = [
  { id: 'floor-lower', name: 'Lower level', level: 0, sort_order: 0 },
  { id: 'floor-main', name: 'Main level', level: 1, sort_order: 1 },
  { id: 'floor-upper', name: 'Upper level', level: 2, sort_order: 2 },
];

const rooms = [
  // Lower level
  { id: 'r-util', floor_id: 'floor-lower', name: 'Utility room', x: 40, y: 40, w: 300, h: 300 },
  { id: 'r-lau', floor_id: 'floor-lower', name: 'Laundry', x: 340, y: 40, w: 220, h: 300 },
  { id: 'r-guest', floor_id: 'floor-lower', name: 'Guest studio', x: 560, y: 40, w: 400, h: 300 },
  { id: 'r-mud', floor_id: 'floor-lower', name: 'Mudroom', x: 40, y: 340, w: 380, h: 240 },
  { id: 'r-stair-low', floor_id: 'floor-lower', name: 'Stair hall', x: 420, y: 340, w: 240, h: 240 },
  { id: 'r-garage', floor_id: 'floor-lower', name: 'Storage', x: 660, y: 340, w: 300, h: 240 },

  // Main level
  { id: 'r-liv', floor_id: 'floor-main', name: 'Living room', x: 40, y: 40, w: 440, h: 320 },
  { id: 'r-kit', floor_id: 'floor-main', name: 'Kitchen', x: 480, y: 40, w: 300, h: 320 },
  { id: 'r-din', floor_id: 'floor-main', name: 'Dining', x: 780, y: 40, w: 180, h: 320 },
  { id: 'r-entry', floor_id: 'floor-main', name: 'Entry hall', x: 40, y: 360, w: 440, h: 220 },
  { id: 'r-powder', floor_id: 'floor-main', name: 'Powder room', x: 480, y: 360, w: 180, h: 220 },
  { id: 'r-stair-main', floor_id: 'floor-main', name: 'Stair hall', x: 660, y: 360, w: 300, h: 220 },

  // Upper level
  { id: 'r-pri', floor_id: 'floor-upper', name: 'Primary bedroom', x: 40, y: 40, w: 380, h: 300 },
  { id: 'r-pribath', floor_id: 'floor-upper', name: 'Primary bath', x: 420, y: 40, w: 200, h: 300 },
  { id: 'r-b2', floor_id: 'floor-upper', name: 'Bedroom 2', x: 620, y: 40, w: 340, h: 300 },
  { id: 'r-hall', floor_id: 'floor-upper', name: 'Hall', x: 40, y: 340, w: 460, h: 240 },
  { id: 'r-bath', floor_id: 'floor-upper', name: 'Shared bath', x: 500, y: 340, w: 220, h: 240 },
  { id: 'r-study', floor_id: 'floor-upper', name: 'Study nook', x: 720, y: 340, w: 240, h: 240 },
];

const objects = [
  // Lower level
  { id: 'o-win-1', floor_id: 'floor-lower', room_id: 'r-guest', kind: 'window', label: 'Studio window', x: 700, y: 40, rotation: 0 },
  { id: 'o-door-1', floor_id: 'floor-lower', room_id: 'r-guest', kind: 'door', label: 'Laundry door', x: 560, y: 190, rotation: 90 },
  { id: 'o-door-2', floor_id: 'floor-lower', room_id: 'r-lau', kind: 'door', label: 'Utility door', x: 340, y: 120, rotation: 90 },
  { id: 'o-door-3', floor_id: 'floor-lower', room_id: 'r-mud', kind: 'door', label: 'Mudroom door', x: 420, y: 460, rotation: 90 },
  { id: 'o-door-4', floor_id: 'floor-lower', room_id: 'r-garage', kind: 'door', label: 'Storage door', x: 660, y: 420, rotation: 90 },
  { id: 'o-door-13', floor_id: 'floor-lower', room_id: 'r-stair-low', kind: 'door', label: 'Hall to laundry', x: 500, y: 340, rotation: 0 },
  { id: 'o-vent-1', floor_id: 'floor-lower', room_id: 'r-lau', kind: 'vent', label: 'Laundry vent', x: 440, y: 90, rotation: 0 },
  { id: 'o-fan-1', floor_id: 'floor-lower', room_id: 'r-lau', kind: 'fan', label: 'Dryer exhaust fan', x: 510, y: 150, rotation: 0 },
  { id: 'o-pur-1', floor_id: 'floor-lower', room_id: 'r-guest', kind: 'purifier', label: 'Studio purifier', x: 620, y: 120, rotation: 0 },
  { id: 'o-s1', floor_id: 'floor-lower', room_id: 'r-guest', kind: 'temp_sensor', label: 'Studio temp', x: 680, y: 230, status: 'online' },
  { id: 'o-s2', floor_id: 'floor-lower', room_id: 'r-guest', kind: 'humidity_sensor', label: 'Studio humidity', x: 790, y: 230, status: 'online' },
  { id: 'o-s3', floor_id: 'floor-lower', room_id: 'r-lau', kind: 'temp_sensor', label: 'Laundry temp', x: 380, y: 250, status: 'offline' },
  { id: 'o-s4', floor_id: 'floor-lower', room_id: 'r-lau', kind: 'humidity_sensor', label: 'Laundry humidity', x: 480, y: 250, status: 'online' },

  // Main level
  { id: 'o-win-2', floor_id: 'floor-main', room_id: 'r-liv', kind: 'window', label: 'Living window north', x: 200, y: 40, rotation: 0 },
  { id: 'o-win-3', floor_id: 'floor-main', room_id: 'r-liv', kind: 'window', label: 'Living window east', x: 340, y: 40, rotation: 0 },
  { id: 'o-win-4', floor_id: 'floor-main', room_id: 'r-din', kind: 'window', label: 'Dining window', x: 960, y: 190, rotation: 90 },
  { id: 'o-win-5', floor_id: 'floor-main', room_id: 'r-kit', kind: 'window', label: 'Kitchen window', x: 620, y: 40, rotation: 0 },
  { id: 'o-door-5', floor_id: 'floor-main', room_id: 'r-entry', kind: 'door', label: 'Front door', x: 250, y: 580, rotation: 0 },
  { id: 'o-door-6', floor_id: 'floor-main', room_id: 'r-liv', kind: 'door', label: 'Living doorway', x: 200, y: 360, rotation: 0 },
  { id: 'o-door-7', floor_id: 'floor-main', room_id: 'r-kit', kind: 'door', label: 'Kitchen doorway', x: 700, y: 360, rotation: 0 },
  { id: 'o-vent-2', floor_id: 'floor-main', room_id: 'r-liv', kind: 'vent', label: 'Living vent', x: 140, y: 130, rotation: 0 },
  { id: 'o-vent-3', floor_id: 'floor-main', room_id: 'r-kit', kind: 'vent', label: 'Kitchen vent', x: 560, y: 110, rotation: 0 },
  { id: 'o-vent-4', floor_id: 'floor-main', room_id: 'r-powder', kind: 'vent', label: 'Powder vent', x: 520, y: 430, rotation: 0 },
  { id: 'o-fan-2', floor_id: 'floor-main', room_id: 'r-kit', kind: 'fan', label: 'Range hood', x: 740, y: 80, rotation: 0 },
  { id: 'o-pur-2', floor_id: 'floor-main', room_id: 'r-liv', kind: 'purifier', label: 'Living purifier', x: 100, y: 250, rotation: 0 },
  { id:'o-s12', floor_id:'floor-main', room_id:'r-liv', kind:'temp_sensor', label:'Living window-side temp', x:120, y:135, status:'online' },
  { id: 'o-s5', floor_id: 'floor-main', room_id: 'r-liv', kind: 'temp_sensor', label: 'Living temp', x: 300, y: 220, status: 'online' },
  { id: 'o-s6', floor_id: 'floor-main', room_id: 'r-liv', kind: 'humidity_sensor', label: 'Living humidity', x: 400, y: 220, status: 'online' },
  { id: 'o-s7', floor_id: 'floor-main', room_id: 'r-kit', kind: 'temp_sensor', label: 'Kitchen temp', x: 560, y: 250, status: 'online' },

  // Upper level
  { id: 'o-win-6', floor_id: 'floor-upper', room_id: 'r-pri', kind: 'window', label: 'Primary window', x: 120, y: 40, rotation: 0 },
  { id: 'o-win-7', floor_id: 'floor-upper', room_id: 'r-pribath', kind: 'window', label: 'Bath window', x: 500, y: 40, rotation: 0 },
  { id: 'o-win-8', floor_id: 'floor-upper', room_id: 'r-b2', kind: 'window', label: 'Bedroom 2 window', x: 760, y: 40, rotation: 0 },
  { id: 'o-door-8', floor_id: 'floor-upper', room_id: 'r-pri', kind: 'door', label: 'Primary doorway', x: 150, y: 340, rotation: 0 },
  { id: 'o-door-9', floor_id: 'floor-upper', room_id: 'r-pribath', kind: 'door', label: 'Bath doorway', x: 420, y: 200, rotation: 90 },
  { id: 'o-door-10', floor_id: 'floor-upper', room_id: 'r-b2', kind: 'door', label: 'Bedroom 2 doorway', x: 740, y: 340, rotation: 0 },
  { id: 'o-door-11', floor_id: 'floor-upper', room_id: 'r-bath', kind: 'door', label: 'Shared bath doorway', x: 600, y: 340, rotation: 0 },
  { id: 'o-vent-5', floor_id: 'floor-upper', room_id: 'r-b2', kind: 'vent', label: 'Bedroom 2 vent', x: 680, y: 110, rotation: 0 },
  { id: 'o-vent-6', floor_id: 'floor-upper', room_id: 'r-hall', kind: 'vent', label: 'Hall vent', x: 200, y: 430, rotation: 0 },
  { id: 'o-fan-3', floor_id: 'floor-upper', room_id: 'r-pribath', kind: 'fan', label: 'Primary bath fan', x: 560, y: 90, rotation: 0 },
  { id: 'o-fan-4', floor_id: 'floor-upper', room_id: 'r-bath', kind: 'fan', label: 'Shared bath fan', x: 560, y: 400, rotation: 0 },
  { id: 'o-s8', floor_id: 'floor-upper', room_id: 'r-pri', kind: 'temp_sensor', label: 'Primary temp', x: 250, y: 200, status: 'online' },
  { id: 'o-s9', floor_id: 'floor-upper', room_id: 'r-pri', kind: 'humidity_sensor', label: 'Primary humidity', x: 340, y: 200, status: 'offline' },
  { id: 'o-s10', floor_id: 'floor-upper', room_id: 'r-b2', kind: 'temp_sensor', label: 'Bedroom 2 temp', x: 700, y: 200, status: 'online' },
  { id: 'o-s11', floor_id: 'floor-upper', room_id: 'r-bath', kind: 'humidity_sensor', label: 'Shared bath humidity', x: 560, y: 480, status: 'online' },
];

function buildReadings(now) {
  const liveOffsets = [4, 24, 44, 64, 84, 104, 124, 144, 164, 184, 204];
  const staleOffsets = [125, 145, 165, 185, 205];
  const offlineOffsets = [190, 210, 230, 250, 270];

  const profiles = [
    { object_id: 'o-s1', metric: 'temperature', base: 66.8, amp: 0.4, phase: 0.4, offsets: liveOffsets },
    { object_id: 'o-s2', metric: 'humidity', base: 44, amp: 1.6, phase: 1.1, offsets: liveOffsets },
    { object_id: 'o-s3', metric: 'temperature', base: 68.2, amp: 0.5, phase: 2.2, offsets: offlineOffsets },
    { object_id: 'o-s4', metric: 'humidity', base: 57, amp: 2.4, phase: 0.2, offsets: liveOffsets },
    { object_id:'o-s12', metric:'temperature', base:68.6, amp:0.25, phase:1.4, offsets:liveOffsets },
    { object_id: 'o-s5', metric: 'temperature', base: 71.6, amp: 0.35, phase: 0.9, offsets: liveOffsets, adjust: (m) => (m < 100 ? -1.2 : 0) },
    { object_id: 'o-s6', metric: 'humidity', base: 45, amp: 1.5, phase: 2.6, offsets: liveOffsets, adjust: (m) => (m < 100 ? 2.5 : 0) },
    { object_id: 'o-s7', metric: 'temperature', base: 73.2, amp: 0.5, phase: 1.7, offsets: liveOffsets, adjust: (m) => (m < 45 ? -0.7 : 0) },
    { object_id: 'o-s8', metric: 'temperature', base: 68.4, amp: 0.3, phase: 0.1, offsets: liveOffsets },
    { object_id: 'o-s9', metric: 'humidity', base: 47, amp: 1.2, phase: 1.4, offsets: offlineOffsets },
    { object_id: 'o-s10', metric: 'temperature', base: 67.9, amp: 0.35, phase: 2.9, offsets: staleOffsets },
    { object_id: 'o-s11', metric: 'humidity', base: 61, amp: 2.2, phase: 0.6, offsets: liveOffsets, adjust: (m) => (m > 65 ? -4 : 0) },
  ];

  const readings = [];
  profiles.forEach((p) => {
    p.offsets.forEach((m) => {
      let value = p.base + Math.sin(m / 31 + p.phase) * p.amp;
      if (p.adjust) value += p.adjust(m);
      readings.push({
        object_id: p.object_id,
        metric: p.metric,
        value: Math.round(value * 10) / 10,
        recorded_at: iso(now - m * MIN),
        source: 'measured',
      });
    });
  });
  return readings;
}

function buildEvents(now) {
  return [
    {
      id: 'e-1',
      kind: 'hvac',
      title: 'HVAC set to 70°F heating',
      room_id: null,
      occurred_at: iso(now - 185 * MIN),
      note: 'Logged from the hallway thermostat by hand.',
    },
    {
      id: 'e-2',
      kind: 'window',
      title: 'Living room window opened',
      room_id: 'r-liv',
      occurred_at: iso(now - 100 * MIN),
      note: 'Opened roughly ten inches.',
    },
    {
      id: 'e-3',
      kind: 'fan',
      title: 'Primary bath exhaust fan on',
      room_id: 'r-pribath',
      occurred_at: iso(now - 65 * MIN),
      note: '',
    },
    {
      id: 'e-4',
      kind: 'fan',
      title: 'Kitchen range hood on',
      room_id: 'r-kit',
      occurred_at: iso(now - 45 * MIN),
      note: 'While cooking.',
    },
    {
      id: 'e-5',
      kind: 'purifier',
      title: 'Living room purifier set to auto',
      room_id: 'r-liv',
      occurred_at: iso(now - 22 * MIN),
      note: '',
    },
    {
      id: 'e-6',
      kind: 'door',
      title: 'Front door opened',
      room_id: 'r-entry',
      occurred_at: iso(now - 6 * MIN),
      note: 'Groceries, about two minutes open.',
    },
  ];
}

export function buildDemoHome(now = Date.now()) {
  return {
    floors: floors.map((f) => ({ ...f })),
    rooms: rooms.map((r) => ({ ...r })),
    objects: objects.map((o) => ({ ...o })),
    readings: buildReadings(now),
    events: buildEvents(now),
    profile: {
      id: 'profile-demo',
      name: 'Maple Row Townhouse',
      location_label: 'Fictional three-storey townhouse · demo climate',
      outdoor_temp: 52.4,
      outdoor_humidity: 78,
      outdoor_condition: 'Light rain',
      outdoor_updated_at: iso(now - 6 * MIN),
    },
  };
}
