import { Area, AreaChart, ResponsiveContainer } from "recharts";

export function Sparkline({ data, invert = false }: { data: number[]; invert?: boolean }) {
  const chartData = data.map((v, i) => ({ i, v }));
  const good = invert ? data[0] >= data[data.length - 1] : data[0] <= data[data.length - 1];
  const stroke = good ? "var(--accent)" : "oklch(0.6 0.2 25)";
  return (
    <div className="h-10 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.4} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={stroke}
            strokeWidth={1.75}
            fill="url(#spark-fill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}