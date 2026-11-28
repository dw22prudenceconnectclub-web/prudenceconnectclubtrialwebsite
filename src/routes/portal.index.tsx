import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Centered } from "@/components/portal/ui";
import { useAuth } from "@/hooks/use-auth";
import { homePath } from "@/lib/portal-types";
import { siteHead } from "@/components/site/page";

export const Route = createFileRoute("/portal/")({
  head: () => ({
    meta: [
      ...siteHead("Portal", "Access the Prudence Connect Club portal for your approved role.").meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PortalIndex,
});

function PortalIndex() {
  const { loading, userId, profile } = useAuth();
  if (loading)
    return (
      <Centered>
        <p className="text-sm text-muted-foreground">Loading…</p>
      </Centered>
    );
  if (!userId) return <Navigate to="/login" />;
  return <Navigate to={homePath(profile?.role ?? "member")} />;
}
