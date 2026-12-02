import { useQuery } from "@tanstack/react-query";
import { resolveSiteText } from "@/data/site-text";
import { listSiteContent } from "@/lib/portal-api";

export const siteContentKey = ["site-content"] as const;

/** Admin-editable text. Returns the built-in text until (and unless) the backend has an override. */
export function useSiteText() {
  const { data } = useQuery({
    queryKey: siteContentKey,
    queryFn: listSiteContent,
    staleTime: 60_000,
    retry: false,
  });
  const content = data ?? {};
  return (key: string) => resolveSiteText(content, key);
}
