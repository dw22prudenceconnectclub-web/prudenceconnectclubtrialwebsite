import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/join")({
  validateSearch: (search: Record<string, unknown>) => ({
    event: typeof search["event"] === "string" ? search["event"] : "",
  }),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/",
      search: search.event ? { event: search.event } : {},
      hash: "participate",
      replace: true,
    });
  },
});
