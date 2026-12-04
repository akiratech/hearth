import { useRef, useState } from 'react';
import { Camera, Check } from 'lucide-react';
import { KIND_LABEL } from '@/lib/planHelpers';
import PrivatePhoto from '@/components/PrivatePhoto';
import PhotoAttachDialog from '@/components/inspector/PhotoAttachDialog';

export default function PhotoSection({ object, rooms, actions }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const hasPhoto = Boolean(object.photo_uri);

  return (
    <div className="mt-4 border-t border-border pt-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Photo</p>
        {hasPhoto && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F0E8] px-2 py-0.5 text-[10.5px] font-medium text-[#3B6045]">
            <Check size={10} aria-hidden="true" /> confirmed by you
          </span>
        )}
      </div>

      {hasPhoto ? (
        <div className="mt-2">
          <div className="overflow-hidden rounded-xl border border-border">
            <PrivatePhoto
              fileUri={object.photo_uri}
              alt={`Photo you attached to ${object.label || KIND_LABEL[object.kind]}`}
              className="h-32 w-full"
            />
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
            You confirmed this shows: {object.confirmed_kind === 'unsure'
              ? 'not sure'
              : KIND_LABEL[object.confirmed_kind] || KIND_LABEL[object.kind]}
            {object.photo_room_id
              ? ` · ${rooms.find((r) => r.id === object.photo_room_id)?.name || 'a room'}`
              : ' · not inside a room'}
          </p>
        </div>
      ) : (
        <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
          No photo yet. A photo only records what you confirm — it never tells the app what a wall,
          window or vent is doing.
        </p>
      )}

      <button
        type="button"
        ref={triggerRef}
        onClick={() => setOpen(true)}
        className="mt-2 flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[11.5px] text-muted-foreground transition-colors hover:text-foreground focus-ring"
      >
        <Camera size={12} aria-hidden="true" />
        {hasPhoto ? 'Replace photo' : 'Attach a photo'}
      </button>

      {open && (
        <PhotoAttachDialog
          returnFocusRef={triggerRef}
          object={object}
          rooms={rooms}
          onCancel={() => setOpen(false)}
          onSave={async (patch) => {
            if (!await actions.updateObject(object.id, patch)) return false;
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}