const fs = require("fs");
function edit(p, pairs) {
  let c = fs.readFileSync(p, "utf8");
  const crlf = c.includes("\r\n");
  c = c.replace(/\r\n/g, "\n");
  for (const [a, b] of pairs) {
    if (!c.includes(a)) throw new Error(p + " missing: " + a.slice(0, 50));
    c = c.replace(a, b);
  }
  fs.writeFileSync(p, crlf ? c.replace(/\n/g, "\r\n") : c);
}

edit("src/components/portal/admin.tsx", [
  [
    'import { useEffect, useState } from "react";',
    'import { useEffect, useState } from "react";\nimport { useQueryClient } from "@tanstack/react-query";',
  ],
  [
    'import { memberStats } from "@/lib/member-stats";',
    'import { memberStats } from "@/lib/member-stats";\nimport { siteTextFields, type SiteTextField } from "@/data/site-text";\nimport { siteContentKey } from "@/hooks/use-site-text";',
  ],
  [
    "  adminUpdateProfile,\n  listAttendance,",
    "  adminUpdateProfile,\n  deleteSiteContent,\n  listAttendance,",
  ],
  ["  listProfiles,\n  setContactFeatured,", "  listProfiles,\n  listSiteContent,\n  saveSiteContent,\n  setContactFeatured,"],
]);

edit("src/routes/portal.admin.tsx", [
  [
    'import { ApprovalsPanel, OverviewPanel, PeoplePanel } from "@/components/portal/admin";',
    'import {\n  ApprovalsPanel,\n  MembersOverviewPanel,\n  OverviewPanel,\n  PeoplePanel,\n  SiteTextPanel,\n} from "@/components/portal/admin";',
  ],
  ['          "Overview",\n          "Sign-up approvals",', '          "Overview",\n          "Members overview",\n          "Sign-up approvals",'],
  ['          "Website health",\n          "Account security",', '          "Website health",\n          "Website text",\n          "Account security",'],
  ["        <OverviewPanel />\n", "        <OverviewPanel />\n        <MembersOverviewPanel />\n"],
  ["        <HealthPanel />\n", "        <HealthPanel />\n        <SiteTextPanel />\n"],
]);
console.log("ok");
