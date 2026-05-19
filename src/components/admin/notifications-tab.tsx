import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const EVENTS = [
  { id: "submitted", label: "Request submitted", desc: "Notify approvers when a new request lands in their queue." },
  { id: "reminder", label: "Pending reminder", desc: "Daily nudge for items awaiting action over 24h." },
  { id: "approved", label: "Request approved", desc: "Notify requestor when their request is approved." },
  { id: "revision", label: "Revision requested", desc: "Notify requestor when changes are requested." },
  { id: "rejected", label: "Request rejected", desc: "Notify requestor when their request is rejected." },
  { id: "escalation", label: "Escalation to Admin", desc: "Notify Admin when SLA breached or max revisions hit." },
];

export function NotificationsTab() {
  const [channels, setChannels] = useState({ email: true, inApp: true, teams: false });
  const [events, setEvents] = useState<Record<string, boolean>>({
    submitted: true, reminder: true, approved: true, revision: true, rejected: true, escalation: true,
  });
  const [digest, setDigest] = useState("08:30");

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader><CardTitle className="text-base">Delivery Channels</CardTitle></CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {(["email", "inApp", "teams"] as const).map((k) => (
            <div key={k} className="flex items-center justify-between rounded-md border bg-muted/20 px-3 py-2.5">
              <div>
                <Label className="text-sm capitalize">{k === "inApp" ? "In-app" : k === "teams" ? "MS Teams" : "Email"}</Label>
                <p className="text-xs text-muted-foreground">
                  {k === "email" ? "SMTP via Polycab IT" : k === "inApp" ? "Bell notifications" : "Channel webhook"}
                </p>
              </div>
              <Switch checked={channels[k]} onCheckedChange={(v) => setChannels({ ...channels, [k]: v })} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Event Triggers</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {EVENTS.map((ev) => (
            <div key={ev.id} className="flex items-center justify-between rounded-md border bg-muted/20 px-3 py-2.5">
              <div className="min-w-0 pr-3">
                <Label className="text-sm">{ev.label}</Label>
                <p className="text-xs text-muted-foreground">{ev.desc}</p>
              </div>
              <Switch checked={events[ev.id]} onCheckedChange={(v) => setEvents({ ...events, [ev.id]: v })} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Daily Digest</CardTitle></CardHeader>
        <CardContent className="flex items-end gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="digest">Send time (IST)</Label>
            <Input id="digest" type="time" value={digest} onChange={(e) => setDigest(e.target.value)} className="max-w-[160px]" />
          </div>
          <p className="pb-2 text-xs text-muted-foreground">Summary of pending items and approvals from the past 24h.</p>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => toast.success("Notification preferences saved")} className="bg-accent text-accent-foreground hover:bg-accent/90">
          Save Changes
        </Button>
      </div>
    </div>
  );
}