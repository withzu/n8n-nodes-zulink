import type {
  ILoadOptionsFunctions,
  INodeListSearchResult,
} from "n8n-workflow";

import { apiRequest } from "./apiRequest";

type BioPageList = { data: { id: string; title: string; url: string }[] };

export async function searchBioPages(
  this: ILoadOptionsFunctions,
  filter = "",
): Promise<INodeListSearchResult> {
  const { data } = (await apiRequest.call(this, "/bio-pages")) as BioPageList;
  const search = filter.trim().toLowerCase();
  return {
    results: data
      .filter(({ title, url }) =>
        `${title} ${url}`.toLowerCase().includes(search),
      )
      .map(({ id, title, url }) => ({ name: title, value: id, url })),
  };
}
