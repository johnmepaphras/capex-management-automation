import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { topDepartments } from "@/lib/reports-data";

export function TopDepartmentsChart() {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={topDepartments} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
        <XAxis type="number" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={{ stroke: "var(--border)" }} tickFormatter={(v) => `₹${v}Cr`} />
        <YAxis dataKey="department" type="category" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={96} />
        <Tooltip
          cursor={{ fill: "color-mix(in oklch, var(--muted) 60%, transparent)" }}
          contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12, color: "var(--popover-foreground)" }}
          formatter={(v: number) => [`₹${v.toFixed(1)} Cr`, "Approved"]}
        />
        <Bar dataKey="value" fill="var(--accent)" radius={[0, 4, 4, 0]} maxBarSize={24} />
      </BarChart>
    </ResponsiveContainer>
  );
}