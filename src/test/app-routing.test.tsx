import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { publicSectionIds } from "@/lib/site-navigation";
import { Route as AboutRoute } from "@/routes/about";
import { Route as AwardsRoute } from "@/routes/awards";
import { Route as BoardRoute } from "@/routes/board";
import { Route as CollabsRoute } from "@/routes/collabs";
import { Route as EventsRoute } from "@/routes/events";
import { Route as HelpRoute } from "@/routes/help";
import { Route as JoinRoute } from "@/routes/join";
import { Route as MediaRoute } from "@/routes/media";
import { Route as ReportsRoute } from "@/routes/reports";
import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

type RedirectLike = {
  options: { to?: string; hash?: string; replace?: boolean; search?: unknown };
};

function redirectFrom(beforeLoad: unknown, args: unknown = {}) {
  let thrown: unknown;
  try {
    (beforeLoad as (value: unknown) => void)(args);
  } catch (error) {
    thrown = error;
  }
  expect(thrown).toBeTruthy();
  return thrown as RedirectLike;
}

describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const matches = router.matchRoutes("/");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    "/about",
    "/events",
    "/reports",
    "/awards",
    "/collabs",
    "/media",
    "/board",
    "/join",
    "/help",
  ])("keeps a redirect route at %s", (path) => {
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(path);
  });

  it.each(["/login", "/portal/member", "/portal/director", "/portal/admin"])(
    "keeps the separate route at %s",
    (path) => {
      expect(router.matchRoutes(path).at(-1)?.routeId).toBe(path);
    },
  );

  it.each([
    [AboutRoute, "about"],
    [EventsRoute, "events"],
    [ReportsRoute, "reports"],
    [AwardsRoute, "awards"],
    [CollabsRoute, "collaborate"],
    [MediaRoute, "media"],
    [BoardRoute, "board"],
    [HelpRoute, "help"],
  ])("redirects an old public route to /%s", (route, hash) => {
    const redirect = redirectFrom(route.options.beforeLoad);
    expect(redirect.options).toMatchObject({ to: "/", hash, replace: true });
  });

  it("redirects /join to the participation section with its selected event", () => {
    const redirect = redirectFrom(JoinRoute.options.beforeLoad, {
      search: { event: "Community drive" },
    });
    expect(redirect.options).toMatchObject({
      to: "/",
      hash: "participate",
      replace: true,
      search: { event: "Community drive" },
    });
  });

  it("publishes one unique anchor id for each public section", () => {
    expect(publicSectionIds).toEqual([
      "about",
      "events",
      "reports",
      "awards",
      "collaborate",
      "media",
      "board",
      "participate",
      "help",
    ]);
    expect(new Set(publicSectionIds).size).toBe(publicSectionIds.length);
  });
});
