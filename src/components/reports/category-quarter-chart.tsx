import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { categoryByQuarter } from "@/lib/reports-data";

const SERIES = [
  { key: "Equipment", color: "var(--accent)" },
  { key: "IT", color: "color-mix(in oklch, var(--accent) 70%, var(--primary))" },
  { key: "Facilities", color: "color-mix(in oklch, var(--accent) 45%, var(--primary))" },
  { key: "R&D", color: "color-mix(in oklch, var(--accent) 25%, var(--primary))" },
  { key: "Other", color: "color-mix(in oklch, var(--primary) 70%, var(--accent))" },
];

export function CategoryQuarterChart() {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={categoryByQuarter} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="quarter" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={{ stroke: "var(--border)" }} />
        <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}Cr`} width={52} />
        <Tooltip
          cursor={{ fill: "color-mix(in oklch, var(--muted) 60%, transparent)" }}
          contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12, color: "var(--popover-foreground)" }}
          formatter={(v: number, name) => [`₹${v.toFixed(1)} Cr`, name as string]}
        />
        <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} iconType="circle" iconSize={8} />
        {SERIES.map((s, i) => (
          <Bar key={s.key} dataKey={s.key} stackId="q" fill={s.color} radius={i === SERIES.length - 1 ? [4, 4, 0, 0] : 0} maxBarSize={56} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}