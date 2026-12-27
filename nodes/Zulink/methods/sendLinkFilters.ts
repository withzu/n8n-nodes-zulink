import type {
  IDataObject,
  IExecuteSingleFunctions,
  IHttpRequestOptions,
} from "n8n-workflow";

type LinkFilters = {
  domain?: { value: string };
  tags?: string;
  excludedTags?: string;
  expiresAfter?: string;
  expiresBefore?: string;
} & Record<string, unknown>;

/** Yes or no filters, keyed by the field name the API uses. */
export const settingFilters = {
  abTest: "Has A/B Test",
  openGraph: "Has Custom Preview",
  password: "Has Password",
  targeting: "Has Targeting",
  utm: "Has UTM Parameters",
  cloaking: "Is Cloaked",
  indexing: "Is Indexable",
};

const splitList = (value = "") =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const isoDates = (value?: string) =>
  value ? [new Date(value).toISOString()] : [];

/** The API takes its filters as one JSON encoded query parameter. */
export async function sendLinkFilters(
  this: IExecuteSingleFunctions,
  requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
  const filters = this.getNodeParameter("filters", {}) as LinkFilters;
  const candidates: [field: string, operator: string, values: string[]][] = [
    ["domain", "is_any_of", splitList(filters.domain?.value)],
    ["tag", "is_any_of", splitList(filters.tags)],
    ["tag", "is_none_of", splitList(filters.excludedTags)],
    ["expiry", "after", isoDates(filters.expiresAfter)],
    ["expiry", "before", isoDates(filters.expiresBefore)],
    ...Object.keys(settingFilters)
      .filter((field) => filters[field] !== undefined)
      .map((field): [string, string, string[]] => [
        field,
        "is",
        [String(filters[field])],
      ]),
  ];
  const active = candidates
    .filter(([, , values]) => values.length > 0)
    .map(([field, operator, values]) => ({
      field,
      id: `${field}_${operator}`,
      operator,
      values,
    }));
  if (active.length === 0) return requestOptions;
  const qs: IDataObject = {
    ...requestOptions.qs,
    filters: JSON.stringify(active),
  };
  return { ...requestOptions, qs };
}
