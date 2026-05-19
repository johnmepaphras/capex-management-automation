import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { DEFAULT_BENCHMARKS, type BenchmarkRow } from "@/lib/admin-data";

export function FinancialTab() {
  const [discount, setDiscount] = useState(10);
  const [currency, setCurrency] = useState("INR");
  const [rows, setRows] = useState<BenchmarkRow[]>(DEFAULT_BENCHMARKS);

  function update(id: string, patch: Partial<BenchmarkRow>) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }
  function remove(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }
  function add() {
    setRows((prev) => [
      ...prev,
      { id: `b-${Date.now()}`, category: "New category", roiRange: "", paybackRange: "" },
    ]);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Default Discount Rate</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="discount">Rate (%)</Label>
            <div className="flex items-center gap-2">
              <Input id="discount" type="number" step="0.5" value={discount} onChange={(e) => setDiscount(Number(e.target.value) || 0)} className="max-w-[160px]" />
              <span className="text-sm text-muted-foreground">% — pre-fills new requests</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Base Currency</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <Label>Currency</Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger className="max-w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="INR">INR — Indian Rupee (₹)</SelectItem>
                <SelectItem value="USD">USD — US Dollar ($)</SelectItem>
                <SelectItem value="EUR">EUR — Euro (€)</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Category Benchmarks</CardTitle>
            <p className="text-xs text-muted-foreground">Typical ROI and payback ranges shown to requestors as guidance.</p>
          </div>
          <Button variant="outline" size="sm" onClick={add}><Plus className="h-3.5 w-3.5" /> Add Row</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Typical ROI Range</TableHead>
                <TableHead>Typical Payback Range</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell><Input value={r.category} onChange={(e) => update(r.id, { category: e.target.value })} /></TableCell>
                  <TableCell><Input value={r.roiRange} onChange={(e) => update(r.id, { roiRange: e.target.value })} /></TableCell>
                  <TableCell><Input value={r.paybackRange} onChange={(e) => update(r.id, { paybackRange: e.target.value })} /></TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => remove(r.id)} className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => toast.success("Financial settings saved")} className="bg-accent text-accent-foreground hover:bg-accent/90">
          Save Changes
        </Button>
      </div>
    </div>
  );
}