import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ROLE_BADGE, type AdminRole } from "@/lib/admin-data";

export function RoleBadge({ role, className }: { role: AdminRole; className?: string }) {
  return (
    <Badge className={cn("font-medium", ROLE_BADGE[role], className)}>{role}</Badge>
  );
}