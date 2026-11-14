const STYLES = {
  measured: 'bg-[#E7F0E8] text-[#3B6045]',
  estimated: 'bg-[#F7EEDC] text-[#7A5F2C]',
  stale: 'bg-[#F4E9DA] text-[#8A5E31]',
  offline: 'bg-[#ECE9E1] text-[#6B665D]',
  empty: 'bg-[#ECE9E1] text-[#6B665D]',
  unknown: 'bg-[#ECE9E1] text-[#6B665D]',
};

const LABELS = {
  measured: 'Measured',
  estimated: 'Estimated',
  stale: 'Stale',
  offline: 'Offline',
  empty: 'No readings yet',
  unknown: 'No sensor',
};

export default function StateChip({ state, label = undefined, className = '' }) {
  const style = STYLES[state] || STYLES.unknown;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${style} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          state === 'measured'
            ? 'bg-[#4F7F5C]'
            : state === 'estimated'
            ? 'bg-[#B78F45]'
            : state === 'stale'
            ? 'bg-[#B57F45]'
            : 'bg-[#8E887C]'
        }`}
      />
      {label || LABELS[state] || 'Unknown'}
    </span>
  );
}