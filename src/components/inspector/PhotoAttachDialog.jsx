import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Check, ImageUp, Loader2 } from 'lucide-react';
import { localStore } from '@/api/localStore';
import { KIND_LABEL } from '@/lib/planHelpers';
import PrivatePhoto from '@/components/PrivatePhoto';

const KIND_OPTIONS = [
  'window',
  'door',
  'vent',
  'fan',
  'purifier',
  'temp_sensor',
  'humidity_sensor',
  'unsure',
];

export default function PhotoAttachDialog({ object, rooms, onCancel, onSave, returnFocusRef }) {
  const [step, setStep] = useState('choose');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [fileUri, setFileUri] = useState(null);
  const [uploading, setPreparing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [kind, setKind] = useState(object.kind);
  const [roomId, setRoomId] = useState(object.room_id || '');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    const trigger = returnFocusRef.current;
    return () => {
      dialog.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [returnFocusRef]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pick = (event) => {
    const chosen = event.target.files?.[0];
    if (!chosen) return;
    setError(null);
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  };

  const upload = async () => {
    if (!file) return;
    setPreparing(true);
    setError(null);
    try {
      const result = await localStore.photos.save({ file });
      setFileUri(result.file_uri);
      setStep('confirm');
    } catch (err) {
      setError(err?.message || 'That photo could not be prepared locally.');
    } finally {
      setPreparing(false);
    }
  };

  const save = async () => {
    if (!confirmed || !fileUri) return;
    setSaving(true);
    setError(null);
    try {
      const result = await onSave({
        photo_uri: fileUri,
        photo_confirmed: true,
        confirmed_kind: kind,
        photo_room_id: roomId || null,
        ...(kind !== 'unsure' ? { kind } : {}),
        ...(roomId ? { room_id: roomId } : {}),
      });
      if (result === false) setError('The photo could not be saved. Check browser storage or reload the demo.');
    } catch (err) {
      setError(err?.message || 'The photo could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="fixed inset-0 m-auto h-full max-h-none w-full max-w-none bg-transparent p-0 text-foreground open:flex items-end justify-center backdrop:bg-[#1F2422]/35 backdrop:backdrop-blur-sm sm:items-center sm:p-6"
      aria-labelledby="photo-dialog-title"
      onCancel={(event) => { event.preventDefault(); if (!saving) onCancel(); }}
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-border bg-card p-5 shadow-xl sm:rounded-3xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Photo for {object.label || KIND_LABEL[object.kind]}
            </p>
            <h2 id="photo-dialog-title" className="mt-1 font-display text-2xl leading-tight">
              {step === 'choose' ? 'Add a photo' : 'Confirm what we are looking at'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="shrink-0 rounded-full border border-border px-3 py-1.5 text-[11.5px] text-muted-foreground focus-ring"
          >
            Cancel
          </button>
        </div>

        {step === 'choose' && (
          <div className="mt-4">
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              Photos are attached to a single object on your plan. You choose what the photo shows
              and where the object is — nothing is worked out from the image.
            </p>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-4 flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-secondary/40 px-4 py-8 text-center transition-colors hover:border-primary/40 focus-ring"
            >
              {preview ? (
                <img src={preview} alt="Selected photo preview" className="max-h-44 rounded-xl object-cover" />
              ) : (
                <>
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-card text-muted-foreground">
                    <ImageUp size={18} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="text-[13px] font-medium">Choose or take a photo</span>
                  <span className="text-[11.5px] text-muted-foreground">JPEG, PNG or WebP · stored privately</span>
                </>
              )}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={pick}
              className="hidden"
            />

            <p className="mt-3 rounded-xl bg-secondary/60 px-3 py-2 text-[11.5px] leading-relaxed text-muted-foreground">
              A photo can show where a window, vent or sensor sits. It cannot show insulation,
              hidden leaks or exact airflow, and this demo will never claim it does.
            </p>

            {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}

            <button
              type="button"
              disabled={!file || uploading}
              onClick={upload}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-opacity disabled:opacity-40 focus-ring"
            >
              {uploading ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <Camera size={14} aria-hidden="true" />}
              {uploading ? 'Preparing…' : 'Continue'}
            </button>
          </div>
        )}

        {step === 'confirm' && (
          <div className="mt-4">
            <div className="overflow-hidden rounded-2xl border border-border">
              {fileUri ? (
                <PrivatePhoto fileUri={fileUri} alt="Attached photo" className="h-40 w-full" />
              ) : (
                <div className="h-40 w-full bg-secondary" />
              )}
            </div>

            <fieldset className="mt-4">
              <legend className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                What does this photo show?
              </legend>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {KIND_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={kind === option}
                    onClick={() => setKind(option)}
                    className={`rounded-full border px-3 py-1.5 text-[12px] transition-colors focus-ring ${
                      kind === option
                        ? 'border-transparent bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {option === 'unsure' ? 'Not sure' : KIND_LABEL[option]}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-4">
              <label
                htmlFor="photo-room"
                className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground"
              >
                Where is it?
              </label>
              <select
                id="photo-room"
                value={roomId}
                onChange={(event) => setRoomId(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-input bg-card px-2.5 py-2 text-[12.5px] focus-ring"
              >
                <option value="">Not inside a room</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl bg-secondary/60 px-3 py-2.5 text-[11.5px] leading-relaxed">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(event) => setConfirmed(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-[#33503f]"
              />
              <span>
                I checked this and confirm the object is a{' '}
                <strong className="font-medium">
                  {kind === 'unsure' ? 'something I am not sure about' : KIND_LABEL[kind].toLowerCase()}
                </strong>{' '}
                in <strong className="font-medium">{rooms.find((r) => r.id === roomId)?.name || 'no room'}</strong>.
              </span>
            </label>

            {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                disabled={!confirmed || saving}
                onClick={save}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-opacity disabled:opacity-40 focus-ring"
              >
                {saving ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <Check size={14} aria-hidden="true" />}
                {saving ? 'Saving…' : 'Attach to this object'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setStep('choose');
                  setConfirmed(false);
                }}
                className="rounded-full border border-border px-3.5 py-2.5 text-[12px] text-muted-foreground focus-ring"
              >
                Another photo
              </button>
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              Your confirmation is saved with the photo. This demo does not analyse the image and
              does not claim to reveal insulation, hidden leaks or exact airflow.
            </p>
          </div>
        )}
      </div>
    </dialog>, document.body
  );
}