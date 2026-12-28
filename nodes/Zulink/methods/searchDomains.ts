import type {
  ILoadOptionsFunctions,
  INodeListSearchResult,
} from "n8n-workflow";

import { apiRequest } from "./apiRequest";

type Domain = { id: string; hostname: string; status: string };

async function findDomains(
  context: ILoadOptionsFunctions,
  filter: string,
): Promise<Domain[]> {
  const { data } = (await apiRequest.call(context, "/domains")) as {
    data: Domain[];
  };
  const search = filter.trim().toLowerCase();
  return data.filter(({ hostname }) => hostname.includes(search));
}

/** Links only work on verified domains, so the others are not offered. */
export async function searchDomains(
  this: ILoadOptionsFunctions,
  filter = "",
): Promise<INodeListSearchResult> {
  const domains = await findDomains(this, filter);
  return {
    results: domains
      .filter(({ status }) => status === "verified")
      .map(({ hostname }) => ({ name: hostname, value: hostname })),
  };
}

/** Every domain of the project by ID, also those still waiting for DNS. */
export async function searchDomainIds(
  this: ILoadOptionsFunctions,
  filter = "",
): Promise<INodeListSearchResult> {
  const domains = await findDomains(this, filter);
  return {
    results: domains.map(({ id, hostname, status }) => ({
      name: status === "verified" ? hostname : `${hostname} (${status})`,
      value: id,
    })),
  };
}
