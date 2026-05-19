import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/shell/page-shell";

export const Route = createFileRoute("/_authenticated/approvals")({
  component: Page,
});

function Page() {
  return <PageShell title="Approvals" description="Items awaiting your review, decision or financial sign-off." />;
}
