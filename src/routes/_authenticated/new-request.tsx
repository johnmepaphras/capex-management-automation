import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/shell/page-shell";

export const Route = createFileRoute("/_authenticated/new-request")({
  component: Page,
});

function Page() {
  return <PageShell title="New Request" description="Initiate a new Capital Expenditure request and run financial analysis." />;
}
