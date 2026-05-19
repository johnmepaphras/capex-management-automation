import { useMemo, useState } from "react";
import { Plus, Trash2, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { DEFAULT_TIERS, ROLES, formatINR, routeForAmount, type ApprovalTier } from "@/lib/admin-data";

export function WorkflowTab() {
  const [tiers, setTiers] = useState<ApprovalTier[]>(DEFAULT_TIERS);
  const [amount, setAmount] = useState<number>(2_500_000);
  const [reminderHours, setReminderHours] = useState(24);
  const [escalateHours, setEscalateHours] = useState(72);
  const [maxRevisions, setMaxRevisions] = useState(3);
  const [maxChangePct, setMaxChangePct] = useState(10);

  const chain = useMemo(() => routeForAmount(amount, tiers), [amount, tiers]);

  function update(id: string, patch: Partial<ApprovalTier>) {
    setTiers((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }
  function remove(id: string) {
    setTiers((prev) => prev.filter((t) => t.id !== id));
  }
  function add() {
    const next = tiers[tiers.length - 1];
    setTiers((prev) => [
      ...prev,
      {
        id: `t${prev.length + 1}-${Date.now()}`,
        label: `Tier ${prev.length + 1}`,
        role: "Approver",
        from: isFinite(next?.to ?? 0) ? next.to : 0,
        to: Number.POSITIVE_INFINITY,
      },
    ]);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Approval Thresholds</CardTitle>
              <p className="text-xs text-muted-foreground">Configure who approves a request based on its value.</p>
            </div>
            <Button variant="outline" size="sm" onClick={add}><Plus className="h-3.5 w-3.5" /> Add Tier</Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {tiers.map((t, i) => (
              <div key={t.id} className="rounded-lg border bg-muted/20 p-3">
                <div className="grid gap-3 md:grid-cols-[1.2fr_1fr_1fr_1fr_auto] md:items-end">
                  <div className="space-y-1">
                    <Label className="text-xs uppercase tracking-wide text-muted-foreground">Tier label</Label>
                    <Input value={t.label} onChange={(e) => update(t.id, { label: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs uppercase tracking-wide text-muted-foreground">Approver role</Label>
                    <Select value={t.role} onValueChange={(v) => update(t.id, { role: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs uppercase tracking-wide text-muted-foreground">From (₹)</Label>
                    <Input
                      type="number"
                      value={t.from}
                      onChange={(e) => update(t.id, { from: Number(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs uppercase tracking-wide text-muted-foreground">To (₹)</Label>
                    <Input
                      type="number"
                      value={isFinite(t.to) ? t.to : ""}
                      placeholder="∞"
                      onChange={(e) => update(t.id, { to: e.target.value === "" ? Number.POSITIVE_INFINITY : Number(e.target.value) })}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(t.id)}
                    disabled={tiers.length <= 1}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-2 text-[11px] text-muted-foreground">
                  Range: {formatINR(t.from)} → {formatINR(t.to)} · Position #{i + 1}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
          <CardHeader>
            <CardTitle className="text-base">Live preview</CardTitle>
            <p className="text-xs text-primary-foreground/70">See where a request would route in real time.</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wide text-primary-foreground/70">Test amount (₹)</Label>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                className="bg-white/10 border-white/20 text-primary-foreground placeholder:text-primary-foreground/50"
              />
              <p className="text-xs text-primary-foreground/70">{formatINR(amount)}</p>
            </div>
            <div className="space-y-2 rounded-lg border border-white/15 bg-black/10 p-3">
              <p className="text-xs uppercase tracking-wide text-primary-foreground/70">Would route to</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {chain.length === 0 ? (
                  <span className="text-sm text-primary-foreground/60">No matching tier</span>
                ) : (
                  chain.map((step, i) => (
                    <span key={i} className="flex items-center gap-1.5">
                      <span className="rounded-md bg-accent px-2 py-1 text-xs font-medium text-accent-foreground">{step}</span>
                      {i < chain.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-primary-foreground/60" />}
                    </span>
                  ))
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Escalation Rules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Row label="Reminder after (hours)" value={reminderHours} onChange={setReminderHours} />
            <Row label="Escalate to Admin after (hours)" value={escalateHours} onChange={setEscalateHours} />
            <Row label="Max revision cycles before Admin escalation" value={maxRevisions} onChange={setMaxRevisions} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Resubmission Rules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Row label="Max amount change % before full chain restart" value={maxChangePct} onChange={setMaxChangePct} suffix="%" />
            <p className="text-xs text-muted-foreground">
              If a requestor edits a submission and the amount changes by more than this %, the approval chain restarts from Tier 1.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => toast.success("Workflow settings saved")} className="bg-accent text-accent-foreground hover:bg-accent/90">
          Save Changes
        </Button>
      </div>
    </div>
  );
}

function Row({ label, value, onChange, suffix }: { label: string; value: number; onChange: (n: number) => void; suffix?: string }) {
  return (
    <div className="grid gap-1.5">
      <Label className="text-sm">{label}</Label>
      <div className="flex items-center gap-2">
        <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} className="max-w-[160px]" />
        {suffix && <span className="text-sm text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}