import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const matches = router.matchRoutes("/");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    ["/about", "/about"],
    ["/events", "/events"],
    ["/reports", "/reports"],
    ["/awards", "/awards"],
    ["/collabs", "/collabs"],
    ["/media", "/media"],
    ["/board", "/board"],
    ["/join", "/join"],
    ["/help", "/help"],
    ["/login", "/login"],
    ["/portal/member", "/portal/member"],
    ["/portal/director", "/portal/director"],
    ["/portal/admin", "/portal/admin"],
  ])("matches %s to its own route", (path, routeId) => {
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(routeId);
  });
});
