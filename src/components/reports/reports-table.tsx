import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Columns3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusPill } from "@/components/my-requests/status-pill";
import { formatINR } from "@/lib/mock-data";
import { REPORT_COLUMNS, type ReportColumnKey, type ReportRow } from "@/lib/reports-data";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 25;

interface Props {
  rows: ReportRow[];
}

type SortDir = "asc" | "desc";

function fmtYears(y: number) {
  if (!Number.isFinite(y) || y <= 0) return "—";
  return `${y.toFixed(1)} yr`;
}

export function ReportsTable({ rows }: Props) {
  const [visible, setVisible] = useState<Record<ReportColumnKey, boolean>>(() =>
    Object.fromEntries(REPORT_COLUMNS.map((c) => [c.key, true])) as Record<ReportColumnKey, boolean>,
  );
  const [sortKey, setSortKey] = useState<ReportColumnKey>("id");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sortKey] as number | string;
      const bv = b[sortKey] as number | string;
      if (typeof av === "number" && typeof bv === "number") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      return sortDir === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageRows = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggleSort(k: ReportColumnKey) {
    if (sortKey === k) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(k);
      setSortDir("asc");
    }
  }

  function sortIcon(k: ReportColumnKey) {
    if (sortKey !== k) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sortDir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />;
  }

  function renderCell(row: ReportRow, key: ReportColumnKey) {
    switch (key) {
      case "id":
        return <span className="font-mono text-xs text-muted-foreground">{row.id}</span>;
      case "project":
        return <span className="font-medium text-foreground">{row.project}</span>;
      case "amount":
        return <span className="tabular-nums">{formatINR(row.amount)}</span>;
      case "roi":
        return <span className="tabular-nums">{row.roi.toFixed(1)}%</span>;
      case "npv":
        return <span className="tabular-nums">{formatINR(row.npv)}</span>;
      case "paybackYears":
        return <span className="tabular-nums">{fmtYears(row.paybackYears)}</span>;
      case "status":
        return <StatusPill status={row.status} />;
      default:
        return row[key] as string;
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{(page - 1) * PAGE_SIZE + 1}</span>–
          <span className="font-medium text-foreground">{Math.min(page * PAGE_SIZE, sorted.length)}</span> of{" "}
          <span className="font-medium text-foreground">{sorted.length}</span> records
        </p>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-1.5">
              <Columns3 className="h-3.5 w-3.5" /> Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {REPORT_COLUMNS.map((c) => (
              <DropdownMenuCheckboxItem
                key={c.key}
                checked={visible[c.key]}
                onCheckedChange={(v) => setVisible((s) => ({ ...s, [c.key]: !!v }))}
                onSelect={(e) => e.preventDefault()}
              >
                {c.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              {REPORT_COLUMNS.filter((c) => visible[c.key]).map((c) => (
                <TableHead key={c.key} className="whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort(c.key)}
                    className={cn(
                      "inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider hover:text-foreground",
                      sortKey === c.key ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {c.label}
                    {sortIcon(c.key)}
                  </button>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.map((row) => (
              <TableRow key={row.id}>
                {REPORT_COLUMNS.filter((c) => visible[c.key]).map((c) => (
                  <TableCell key={c.key} className="whitespace-nowrap text-sm">
                    {renderCell(row, c.key)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          Page {page} of {totalPages}
        </span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// keep import to avoid unused warning under strict TS — used implicitly elsewhere
export { Checkbox as _Checkbox };