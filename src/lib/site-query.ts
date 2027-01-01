import { queryOptions } from "@tanstack/react-query";

import { getSite } from "./site.functions";

export const siteQuery = queryOptions({
  queryKey: ["site"],
  queryFn: () => getSite(),
  staleTime: 60_000,
});
