import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  MOCK_NOTIFICATIONS,
  TYPE_META,
  timeAgo,
  type AppNotification,
} from "@/lib/notifications-data";
import { EmptyState } from "@/components/ui/empty-state";
import { BellOff } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function NotificationCenter({ open, onOpenChange }: Props) {
  const [items, setItems] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);
  const [tab, setTab] = useState<"all" | "unread" | "action">("all");

  const filtered = useMemo(() => {
    if (tab === "unread") return items.filter((n) => n.unread);
    if (tab === "action") return items.filter((n) => n.actionRequired);
    return items;
  }, [items, tab]);

  const unreadCount = items.filter((n) => n.unread).length;

  const markAll = () => setItems((p) => p.map((n) => ({ ...n, unread: false })));
  const markOne = (id: string) =>
    setItems((p) => p.map((n) => (n.id === id ? { ...n, unread: false } : n)));

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="space-y-3 border-b p-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2">
              Notifications
              {unreadCount > 0 && (
                <Badge className="bg-accent text-accent-foreground hover:bg-accent">
                  {unreadCount} new
                </Badge>
              )}
            </SheetTitle>
            <Button
              variant="link"
              size="sm"
              onClick={markAll}
              disabled={unreadCount === 0}
              className="h-auto p-0 text-xs"
            >
              Mark all as read
            </Button>
          </div>
          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList className="h-9 w-full">
              <TabsTrigger value="all" className="flex-1 text-xs">All</TabsTrigger>
              <TabsTrigger value="unread" className="flex-1 text-xs">Unread</TabsTrigger>
              <TabsTrigger value="action" className="flex-1 text-xs">Action Required</TabsTrigger>
            </TabsList>
          </Tabs>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={BellOff}
                title="You're all caught up"
                description="No notifications in this view. New activity will appear here."
              />
            </div>
          ) : (
            <ul className="divide-y">
              {filtered.map((n) => {
                const meta = TYPE_META[n.type];
                const Icon = meta.icon;
                return (
                  <li key={n.id}>
                    <Link
                      to={n.link}
                      onClick={() => {
                        markOne(n.id);
                        onOpenChange(false);
                      }}
                      className={cn(
                        "flex gap-3 px-4 py-3 transition-colors hover:bg-muted/60",
                        n.unread && "bg-accent/[0.04]",
                      )}
                    >
                      <div className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full", meta.ring)}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {meta.label}
                          </p>
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {timeAgo(n.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm leading-snug text-foreground">{n.message}</p>
                      </div>
                      {n.unread && (
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}