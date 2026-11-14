import { X } from 'lucide-react';
import { KIND_LABEL } from '@/lib/planHelpers';

export default function AddedItemsList({ items, onToggleWindow, onRemove }) {
  if (!items.length) {
    return (
      <p className="rounded-2xl bg-secondary/60 px-3 py-3 text-[11.5px] leading-relaxed text-muted-foreground">
        Nothing added yet. Tap what you can see in the photo — each one lands on the plan in this
        room, and you can drag it into place later.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border/70">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between gap-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium">{item.label}</p>
            <p className="text-[11px] text-muted-foreground">{KIND_LABEL[item.kind]}</p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {item.kind === 'window' && (
              <div className="flex items-center gap-0.5 rounded-full bg-secondary/80 p-0.5 text-[11px]">
                <button
                  type="button"
                  aria-pressed={!!item.window_open}
                  onClick={() => onToggleWindow(item, true)}
                  className={`rounded-full px-2 py-1 focus-ring ${
                    item.window_open ? 'bg-card font-medium text-foreground shadow-sm' : 'text-muted-foreground'
                  }`}
                >
                  Open
                </button>
                <button
                  type="button"
                  aria-pressed={!item.window_open}
                  onClick={() => onToggleWindow(item, false)}
                  className={`rounded-full px-2 py-1 focus-ring ${
                    !item.window_open ? 'bg-card font-medium text-foreground shadow-sm' : 'text-muted-foreground'
                  }`}
                >
                  Closed
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => onRemove(item)}
              aria-label={`Remove ${item.label}`}
              className="rounded-full p-1 text-muted-foreground transition-colors hover:text-destructive focus-ring"
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}