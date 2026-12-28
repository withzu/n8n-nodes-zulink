import type {
  ILoadOptionsFunctions,
  INodeListSearchResult,
} from "n8n-workflow";

import { apiRequest, hasNextPage, type LinkPage } from "./apiRequest";

/** Searches slug, destination and notes, newest links first. */
export async function searchLinks(
  this: ILoadOptionsFunctions,
  filter = "",
  paginationToken = "1",
): Promise<INodeListSearchResult> {
  const page = Number(paginationToken);
  const result = (await apiRequest.call(this, "/links", {
    qs: { page, pageSize: 50, query: filter.trim() },
  })) as LinkPage;
  return {
    results: result.data.map(({ id, shortUrl }) => ({
      name: shortUrl,
      value: id,
    })),
    ...(hasNextPage(result) ? { paginationToken: String(page + 1) } : {}),
  };
}
