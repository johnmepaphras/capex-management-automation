import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/shell/page-shell";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Page,
});

function Page() {
  return <PageShell title="Dashboard" description="Portfolio overview, pending actions and CapEx pipeline at a glance." />;
}
