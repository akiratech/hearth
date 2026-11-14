import RoomInspector from '@/components/inspector/RoomInspector';
import ObjectInspector from '@/components/inspector/ObjectInspector';

export default function Inspector({
  selection,
  room,
  object,
  climate,
  rooms,
  floorRooms,
  floorObjects,
  readingsByObject,
  now,
  editing,
  onSelect,
  onClose,
  onDelete,
  actions,
}) {
  return (
    <section className="card-soft p-5" aria-label="Selection details">
      {room && (
        <RoomInspector
          room={room}
          climate={climate}
          floorObjects={floorObjects}
          now={now}
          editing={editing}
          onSelect={onSelect}
          onClose={onClose}
          onDelete={onDelete}
          actions={actions}
        />
      )}
      {object && (
        <ObjectInspector
          object={object}
          floorRooms={floorRooms}
          readingsByObject={readingsByObject}
          now={now}
          editing={editing}
          onSelect={onSelect}
          onClose={onClose}
          onDelete={onDelete}
          actions={actions}
        />
      )}
      {!room && !object && (
        <p className="text-[12.5px] text-muted-foreground">Nothing selected.</p>
      )}
      {selection && (
        <button
          type="button"
          onClick={onClose}
          className="mt-4 text-[11.5px] text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-ring"
        >
          Clear selection
        </button>
      )}
    </section>
  );
}