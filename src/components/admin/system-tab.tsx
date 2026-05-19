import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, Database, Cloud, Shield } from "lucide-react";
import { toast } from "sonner";

export function SystemTab() {
  const stats = [
    { icon: Activity, label: "App version", value: "v1.0.4 — internal preview" },
    { icon: Database, label: "Database", value: "Postgres 16 · Healthy", ok: true },
    { icon: Cloud, label: "Storage", value: "Object store · 4.2 GB / 100 GB" },
    { icon: Shield, label: "SSO", value: "Azure AD · Connected", ok: true },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-accent/10 text-accent">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{s.label}</p>
                <p className="truncate text-sm font-medium">{s.value}</p>
              </div>
              {s.ok && (
                <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">OK</Badge>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Maintenance</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => toast.success("Cache cleared")}>Clear cache</Button>
          <Button variant="outline" onClick={() => toast.success("Reindex queued")}>Reindex search</Button>
          <Button variant="outline" onClick={() => toast.success("Backup started")}>Backup database</Button>
          <Button variant="destructive" onClick={() => toast.success("Maintenance mode toggled")}>Toggle maintenance mode</Button>
        </CardContent>
      </Card>
    </div>
  );
}