import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/shell/page-shell";

export const Route = createFileRoute("/_authenticated/admin")({
  component: Page,
});

function Page() {
  return <PageShell title="Admin Console" description="Manage users, approval tiers, thresholds and financial defaults." />;
}
