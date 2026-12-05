import { memo, useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { clockLabel, readingTimestamp } from '@/lib/planHelpers';

function DeviceChart({ readings, median, unit }) {
  const data = useMemo(() => [...readings]
    .sort((a, b) => readingTimestamp(a) - readingTimestamp(b))
    .map((reading) => ({
      label: clockLabel(reading.recorded_at),
      value: reading.value,
    })), [readings]);

  if (data.length < 2) {
    return (
      <p className="rounded-xl border border-dashed border-border px-3 py-8 text-center text-[12px] text-muted-foreground">
        Not enough readings to draw a trend for this sensor.
      </p>
    );
  }

  return (
    <div className="h-[190px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -22 }}>
          <CartesianGrid stroke="#E7E3D9" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: '#8A867C' }}
            interval="preserveStartEnd"
            tickLine={false}
            axisLine={{ stroke: '#E7E3D9' }}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#8A867C' }}
            tickLine={false}
            axisLine={false}
            domain={['dataMin - 1', 'dataMax + 1']}
            tickFormatter={(value) => `${Math.round(value)}`}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: '1px solid #E7E3D9',
              fontSize: 12,
              padding: '6px 10px',
            }}
            formatter={(value) => [`${value}${unit}`, 'Reading']}
          />
          {median != null && (
            <ReferenceLine
              y={median}
              stroke="#B9B29F"
              strokeDasharray="4 4"
              label={{ value: 'floor median', position: 'insideTopRight', fontSize: 9, fill: '#8A867C' }}
            />
          )}
          <Line
            type="monotone"
            dataKey="value"
            stroke="#55735F"
            strokeWidth={2}
            dot={{ r: 2.5, fill: '#55735F', strokeWidth: 0 }}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
export default memo(DeviceChart);
