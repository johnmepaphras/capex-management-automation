import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { RoleBadge } from "./role-badge";
import { MOCK_AUDIT } from "@/lib/admin-data";

const ACTIONS = Array.from(new Set(MOCK_AUDIT.map((a) => a.action)));

export function AuditTab() {
  const [user, setUser] = useState("");
  const [action, setAction] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const filtered = useMemo(() => {
    return MOCK_AUDIT.filter((row) => {
      if (user && !row.user.toLowerCase().includes(user.toLowerCase())) return false;
      if (action !== "all" && row.action !== action) return false;
      const ts = new Date(row.timestamp).getTime();
      if (from && ts < new Date(from).getTime()) return false;
      if (to && ts > new Date(to).getTime() + 86_400_000) return false;
      return true;
    });
  }, [user, action, from, to]);

  return (
    <div className="space-y-4">
      <Card className="p-3">
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex-1 min-w-[200px] space-y-1">
            <label className="text-xs uppercase tracking-wide text-muted-foreground">User</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={user} onChange={(e) => setUser(e.target.value)} placeholder="Filter by name…" className="pl-9" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-wide text-muted-foreground">Action</label>
            <Select value={action} onValueChange={setAction}>
              <SelectTrigger className="w-[210px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All actions</SelectItem>
                {ACTIONS.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-wide text-muted-foreground">From</label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-[170px]" />
          </div>
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-wide text-muted-foreground">To</label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-[170px]" />
          </div>
          <Button variant="outline" className="ml-auto" onClick={() => toast.success(`Exported ${filtered.length} rows`)}>
            <Download className="h-4 w-4" /> Export
          </Button>
        </div>
      </Card>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead>IP Address</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-mono text-xs">
                  {new Date(row.timestamp).toLocaleString("en-IN", { hour12: false })}
                </TableCell>
                <TableCell className="font-medium">{row.user}</TableCell>
                <TableCell><RoleBadge role={row.role} /></TableCell>
                <TableCell>{row.action}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{row.entity}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{row.ip}</TableCell>
                <TableCell className="max-w-[320px] truncate text-muted-foreground" title={row.details}>{row.details}</TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">No audit entries match.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}