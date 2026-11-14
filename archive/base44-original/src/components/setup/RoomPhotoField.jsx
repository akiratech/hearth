import { useRef, useState } from 'react';
import { Camera, ImageUp, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PrivatePhoto from '@/components/PrivatePhoto';

export default function RoomPhotoField({ room, onUploaded }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const pick = (event) => {
    const chosen = event.target.files?.[0];
    if (!chosen) return;
    setError(null);
    if (preview) URL.revokeObjectURL(preview);
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  };

  const upload = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      await onUploaded(file_uri);
    } catch (err) {
      setError('That photo could not be uploaded. Please try another file.');
      setBusy(false);
    }
  };

  return (
    <div>
      {room.photo_uri && !preview && (
        <div className="overflow-hidden rounded-2xl border border-border">
          <PrivatePhoto fileUri={room.photo_uri} alt={`Saved photo of ${room.name}`} className="h-36 w-full" />
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-3 flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-secondary/40 px-4 py-7 text-center transition-colors hover:border-primary/40 focus-ring"
      >
        {preview ? (
          <img src={preview} alt={`New photo of ${room.name}`} className="max-h-40 rounded-xl object-cover" />
        ) : (
          <>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-card text-muted-foreground">
              <ImageUp size={18} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="text-[13px] font-medium">
              {room.photo_uri ? 'Replace this room’s photo' : 'Take or choose a photo of this room'}
            </span>
            <span className="text-[11.5px] text-muted-foreground">JPG or PNG · stored privately</span>
          </>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={pick}
        className="hidden"
      />

      <p className="mt-3 rounded-xl bg-secondary/60 px-3 py-2 text-[11.5px] leading-relaxed text-muted-foreground">
        The photo is kept with the room and is never analysed. It is a reminder of what you saw, not
        a source of readings.
      </p>

      {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}

      {file && (
        <button
          type="button"
          disabled={busy}
          onClick={upload}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-opacity disabled:opacity-40 focus-ring"
        >
          {busy ? (
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          ) : (
            <Camera size={14} aria-hidden="true" />
          )}
          {busy ? 'Saving photo…' : 'Save photo and continue'}
        </button>
      )}
    </div>
  );
}