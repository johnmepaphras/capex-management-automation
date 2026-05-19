import { forwardRef, useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatINRInput, parseINRInput } from "@/lib/capex-form";

interface Props {
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  placeholder?: string;
  id?: string;
  className?: string;
  invalid?: boolean;
}

export const InrInput = forwardRef<HTMLInputElement, Props>(function InrInput(
  { value, onChange, placeholder, id, className, invalid },
  ref,
) {
  const [text, setText] = useState(formatINRInput(value));

  useEffect(() => {
    setText(formatINRInput(value));
  }, [value]);

  return (
    <div className={cn("relative", className)}>
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
        ₹
      </span>
      <Input
        id={id}
        ref={ref}
        inputMode="decimal"
        value={text}
        aria-invalid={invalid}
        placeholder={placeholder ?? "0"}
        onChange={(e) => {
          const raw = e.target.value;
          setText(raw);
          onChange(parseINRInput(raw));
        }}
        onBlur={() => setText(formatINRInput(value))}
        className="pl-7 text-right tabular-nums"
      />
    </div>
  );
});
