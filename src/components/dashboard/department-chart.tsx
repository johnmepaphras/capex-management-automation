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
import { departmentMonthly, formatLakhs } from "@/lib/mock-data";

const SERIES = [
  { key: "Manufacturing", color: "var(--accent)" },
  { key: "IT", color: "color-mix(in oklch, var(--accent) 70%, var(--primary))" },
  { key: "Facilities", color: "color-mix(in oklch, var(--accent) 45%, var(--primary))" },
  { key: "R&D", color: "color-mix(in oklch, var(--accent) 25%, var(--primary))" },
  { key: "Other", color: "color-mix(in oklch, var(--primary) 70%, var(--accent))" },
];

export function DepartmentChart() {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={departmentMonthly} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="month"
          stroke="var(--muted-foreground)"
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: "var(--border)" }}
        />
        <YAxis
          stroke="var(--muted-foreground)"
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => (v >= 100 ? `${(v / 100).toFixed(1)}Cr` : `${v}L`)}
          width={56}
        />
        <Tooltip
          cursor={{ fill: "color-mix(in oklch, var(--muted) 60%, transparent)" }}
          contentStyle={{
            background: "var(--popover)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            fontSize: 12,
            color: "var(--popover-foreground)",
          }}
          formatter={(value: number, name) => [formatLakhs(value), name as string]}
        />
        <Legend
          wrapperStyle={{ fontSize: 11, paddingTop: 6 }}
          iconType="circle"
          iconSize={8}
        />
        {SERIES.map((s) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            stackId="dept"
            fill={s.color}
            radius={s.key === "Other" ? [4, 4, 0, 0] : 0}
            maxBarSize={48}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
