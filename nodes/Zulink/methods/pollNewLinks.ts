import type {
  IDataObject,
  INodeExecutionData,
  IPollFunctions,
} from "n8n-workflow";

import { apiRequest, hasNextPage, type LinkPage } from "./apiRequest";

type PollState = { lastCreatedAt?: string };

function readFilters(context: IPollFunctions): IDataObject {
  const { domain, tag } = context.getNodeParameter("filters", {}) as {
    domain?: { value: string };
    tag?: string;
  };
  const active = Object.entries({ domain: domain?.value, tag: tag?.trim() })
    .filter(([, value]) => value)
    .map(([field, value]) => ({
      field,
      id: field,
      operator: "is_any_of",
      values: [value],
    }));
  return active.length > 0 ? { filters: JSON.stringify(active) } : {};
}

/** The API lists the newest links first, so reading stops at the last known. */
async function linksSince(
  context: IPollFunctions,
  filters: IDataObject,
  since: string,
): Promise<LinkPage["data"]> {
  // By ID, as a link created meanwhile moves others to the next page.
  const found = new Map<string, LinkPage["data"][number]>();
  for (let page = 1; ; page += 1) {
    const result = (await apiRequest.call(context, "/links", {
      qs: { ...filters, page, pageSize: 100 },
    })) as LinkPage;
    const fresh = result.data.filter(({ createdAt }) => createdAt > since);
    fresh.forEach((link) => found.set(link.id, link));
    if (fresh.length < result.data.length || !hasNextPage(result)) break;
  }
  return [...found.values()].reverse();
}

export async function pollNewLinks(
  this: IPollFunctions,
): Promise<INodeExecutionData[][] | null> {
  const filters = readFilters(this);
  const state = this.getWorkflowStaticData("node") as PollState;
  const isTest = this.getMode() === "manual";

  if (isTest || !state.lastCreatedAt) {
    const { data } = (await apiRequest.call(this, "/links", {
      qs: { ...filters, page: 1, pageSize: 1 },
    })) as LinkPage;
    // A test shows the newest link; the first check only marks the start.
    if (isTest) return data[0] ? [[{ json: data[0] }]] : null;
    state.lastCreatedAt = data[0]?.createdAt ?? new Date().toISOString();
    return null;
  }

  const links = await linksSince(this, filters, state.lastCreatedAt);
  const newest = links.at(-1);
  if (!newest) return null;
  state.lastCreatedAt = newest.createdAt;
  return [links.map((json) => ({ json }))];
}
