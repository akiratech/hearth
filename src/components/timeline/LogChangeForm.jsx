import { useState } from 'react';
import { Plus } from 'lucide-react';
import { EVENT_KINDS } from '@/lib/eventKinds';

const toInputValue = (date) => {
  const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return shifted.toISOString().slice(0, 16);
};

export default function LogChangeForm({ rooms, onAdd }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState('window');
  const [title, setTitle] = useState('');
  const [roomId, setRoomId] = useState('');
  const [when, setWhen] = useState(() => toInputValue(new Date()));
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [dateError, setDateError] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    if (!title.trim() || saving) return;
    const date = new Date(when);
    if (!Number.isFinite(date.getTime())) {
      setDateError('Enter a valid date and time.');
      return;
    }
    setDateError(null);
    setSaving(true);
    try {
      if (!await onAdd({
        kind, title: title.trim(), room_id: roomId || null,
        occurred_at: date.toISOString(), note: note.trim(),
      })) return;
      setTitle('');
      setNote('');
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card/60 px-4 py-3 text-[12.5px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-ring"
      >
        <Plus size={14} aria-hidden="true" /> Log a window, fan or HVAC change
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-border bg-card/80 p-4">
      {dateError && <p role="alert" className="text-destructive">{dateError}</p>}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg">Log what changed</h2>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-[11.5px] text-muted-foreground focus-ring"
        >
          Close
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Kind of change">
        {EVENT_KINDS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={kind === option.id}
            onClick={() => setKind(option.id)}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11.5px] transition-colors focus-ring ${
              kind === option.id
                ? 'border-transparent bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            <option.icon size={12} strokeWidth={1.8} aria-hidden="true" />
            {option.label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">What happened</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            placeholder="Living room window opened"
            className="mt-1 w-full rounded-xl border border-input bg-card px-2.5 py-2 text-[12.5px] focus-ring"
          />
        </label>
        <label>
          <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Room</span>
          <select
            value={roomId}
            onChange={(event) => setRoomId(event.target.value)}
            className="mt-1 w-full rounded-xl border border-input bg-card px-2.5 py-2 text-[12.5px] focus-ring"
          >
            <option value="">Whole home</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">When</span>
          <input
            type="datetime-local"
            value={when}
            onChange={(event) => setWhen(event.target.value)}
            className="mt-1 w-full rounded-xl border border-input bg-card px-2.5 py-2 text-[12.5px] focus-ring"
          />
        </label>
        <label className="sm:col-span-2">
          <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Note (optional)</span>
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Opened about ten inches"
            className="mt-1 w-full rounded-xl border border-input bg-card px-2.5 py-2 text-[12.5px] focus-ring"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={saving || !title.trim()}
        className="mt-3 rounded-full bg-primary px-4 py-2 text-[12.5px] font-medium text-primary-foreground disabled:opacity-40 focus-ring"
      >
        {saving ? 'Saving…' : 'Add to timeline'}
      </button>
    </form>
  );
}