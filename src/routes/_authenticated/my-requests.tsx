import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/shell/page-shell";

export const Route = createFileRoute("/_authenticated/my-requests")({
  component: Page,
});

function Page() {
  return <PageShell title="My Requests" description="Track CapEx requests you have submitted across all workflow stages." />;
}
