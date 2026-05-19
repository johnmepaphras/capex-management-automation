import { cn } from "@/lib/utils";

export function PolycabLogo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-sm ring-1 ring-accent/30",
        className,
      )}
      aria-label="Polycab India"
    >
      <span className="font-serif text-lg leading-none">P</span>
    </div>
  );
}
