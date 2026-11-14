export default function FloorTabs({ floors, activeId, onChange }) {
  if (!floors.length) return null;
  return (
    <div
      role="tablist"
      aria-label="Floor"
      className="flex items-center gap-1 rounded-full bg-secondary/80 p-1"
    >
      {floors.map((floor) => {
        const active = floor.id === activeId;
        return (
          <button
            key={floor.id}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onChange(floor.id)}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] transition-all focus-ring ${
              active
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {floor.name}
          </button>
        );
      })}
    </div>
  );
}