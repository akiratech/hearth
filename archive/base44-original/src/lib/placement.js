/** Spreads items inside a room rectangle so a batch of added objects never stacks. */
export function spotInRoom(room, index) {
  const padX = Math.min(50, room.w / 3);
  const padY = Math.min(50, room.h / 3);
  const cols = Math.max(1, Math.min(4, Math.floor((room.w - padX * 2) / 60) + 1));
  const rows = Math.max(1, Math.min(4, Math.floor((room.h - padY * 2) / 60) + 1));

  const col = index % cols;
  const row = Math.floor(index / cols) % rows;

  const x =
    cols === 1
      ? room.x + room.w / 2
      : room.x + padX + (col * (room.w - padX * 2)) / (cols - 1);
  const y =
    rows === 1
      ? room.y + room.h / 2
      : room.y + padY + (row * (room.h - padY * 2)) / (rows - 1);

  return { x: Math.round(x), y: Math.round(y) };
}