import type { INodeProperties } from "n8n-workflow";

type Locator = Omit<
  INodeProperties,
  "description" | "displayOptions" | "required" | "routing"
>;

/** Picks an entry of the project from a searchable list, or takes its ID. */
const idLocator = (
  displayName: string,
  name: string,
  searchListMethod: string,
): Locator => ({
  displayName,
  name,
  type: "resourceLocator",
  default: { mode: "list", value: "" },
  modes: [
    {
      displayName: "From List",
      name: "list",
      type: "list",
      typeOptions: { searchListMethod, searchable: true },
    },
    {
      displayName: "By ID",
      name: "id",
      type: "string",
      placeholder: "e.g. 0b5c1f0e-3c1d-4a53-9f0e-5a1f0c9d7e21",
    },
  ],
});

export const linkLocator = idLocator("Link", "linkId", "searchLinks");
export const domainIdLocator = idLocator(
  "Domain",
  "domainId",
  "searchDomainIds",
);
export const bioPageLocator = idLocator(
  "Bio Page",
  "bioPageId",
  "searchBioPages",
);
