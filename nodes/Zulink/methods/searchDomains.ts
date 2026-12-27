import type {
  ILoadOptionsFunctions,
  INodeListSearchResult,
} from "n8n-workflow";

type DomainList = { data: { hostname: string; status: string }[] };

/** Links only work on verified domains, so the others are not offered. */
export async function searchDomains(
  this: ILoadOptionsFunctions,
  filter = "",
): Promise<INodeListSearchResult> {
  const { baseUrl } = await this.getCredentials<{ baseUrl: string }>(
    "zulinkApi",
  );
  const { data }: DomainList =
    await this.helpers.httpRequestWithAuthentication.call(this, "zulinkApi", {
      baseURL: `${baseUrl.replace(/\/+$/, "")}/api/v1`,
      url: "/domains",
      json: true,
    });
  const search = filter.trim().toLowerCase();
  return {
    results: data
      .filter(
        ({ hostname, status }) =>
          status === "verified" && hostname.includes(search),
      )
      .map(({ hostname }) => ({ name: hostname, value: hostname })),
  };
}
