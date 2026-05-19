import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/shell/page-shell";

export const Route = createFileRoute("/_authenticated/reports")({
  component: Page,
});

function Page() {
  return <PageShell title="Reports" description="Cross-portfolio analytics, audit trails and exportable financial reports." />;
}
