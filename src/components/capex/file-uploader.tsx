import { useCallback, useRef, useState } from "react";
import { File as FileIcon, UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AttachedFile } from "@/lib/capex-form";

const ACCEPT = ".pdf,.docx,.xlsx,.xls,.png,.jpg,.jpeg";
const MAX = 10;
const MAX_SIZE = 20 * 1024 * 1024; // 20 MB

interface Props {
  files: AttachedFile[];
  onChange: (files: AttachedFile[]) => void;
}

export function FileUploader({ files, onChange }: Props) {
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(
    (list: FileList | null) => {
      if (!list) return;
      setError(null);
      const incoming = Array.from(list);
      const available = MAX - files.length;
      if (available <= 0) {
        setError(`Maximum ${MAX} files allowed.`);
        return;
      }
      const accepted: AttachedFile[] = [];
      for (const f of incoming.slice(0, available)) {
        if (f.size > MAX_SIZE) {
          setError(`"${f.name}" exceeds the 20 MB limit.`);
          continue;
        }
        accepted.push({
          id: `${f.name}-${f.size}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: f.name,
          size: f.size,
          type: f.type,
        });
      }
      onChange([...files, ...accepted]);
    },
    [files, onChange],
  );

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed bg-muted/20 px-6 py-8 text-center transition-colors",
          drag ? "border-accent bg-accent/5" : "border-border hover:border-accent/50",
        )}
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 text-accent">
          <UploadCloud className="h-5 w-5" />
        </span>
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-foreground">
            Drop files here or click to browse
          </p>
          <p className="text-xs text-muted-foreground">
            PDF, DOCX, XLSX, PNG, JPG · Up to {MAX} files · 20 MB each
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      {files.length > 0 && (
        <ul className="space-y-1.5">
          {files.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between rounded-md border bg-card px-3 py-2 text-sm"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <FileIcon className="h-4 w-4 shrink-0 text-accent" />
                <span className="truncate font-medium text-foreground">{f.name}</span>
                <span className="text-[11px] text-muted-foreground">
                  {(f.size / 1024).toFixed(0)} KB
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={() => onChange(files.filter((x) => x.id !== f.id))}
                aria-label={`Remove ${f.name}`}
              >
                <X className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <p className="text-[11px] text-muted-foreground">
        {files.length} of {MAX} files attached
      </p>
    </div>
  );
}
