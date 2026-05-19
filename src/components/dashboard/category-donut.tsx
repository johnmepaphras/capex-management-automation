import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { categoryUtilisation, formatLakhs } from "@/lib/mock-data";

const COLORS = [
  "var(--accent)",
  "color-mix(in oklch, var(--accent) 70%, var(--primary))",
  "color-mix(in oklch, var(--accent) 45%, var(--primary))",
  "color-mix(in oklch, var(--accent) 25%, var(--primary))",
  "color-mix(in oklch, var(--primary) 70%, var(--accent))",
];

export function CategoryDonut() {
  const total = categoryUtilisation.reduce((s, d) => s + d.value, 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              contentStyle={{
                background: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                fontSize: 12,
                color: "var(--popover-foreground)",
              }}
              formatter={(value: number, name) => [formatLakhs(value), name as string]}
            />
            <Pie
              data={categoryUtilisation}
              dataKey="value"
              nameKey="name"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={2}
              stroke="var(--card)"
              strokeWidth={2}
            >
              {categoryUtilisation.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Utilised YTD
          </span>
          <span className="font-serif text-2xl leading-tight text-foreground">
            {formatLakhs(total)}
          </span>
        </div>
      </div>

      <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {categoryUtilisation.map((d, i) => {
          const pct = (d.value / d.budget) * 100;
          return (
            <li
              key={d.name}
              className="flex items-center justify-between rounded-md border border-transparent px-2 py-1.5 text-xs hover:bg-muted/40"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: COLORS[i % COLORS.length] }}
                />
                <span className="truncate font-medium text-foreground">{d.name}</span>
              </span>
              <span className="flex items-center gap-2 text-muted-foreground">
                <span>{formatLakhs(d.value)}</span>
                <span className="rounded-full bg-muted px-1.5 py-px text-[10px] font-medium text-foreground">
                  {pct.toFixed(0)}%
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
