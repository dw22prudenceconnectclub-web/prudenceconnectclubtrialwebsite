import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/collabs")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "collaborate", replace: true });
  },
});
