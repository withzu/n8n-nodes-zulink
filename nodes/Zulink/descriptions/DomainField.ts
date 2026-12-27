import type { INodeProperties } from "n8n-workflow";

/** Picks a verified domain of the project, or takes its hostname as text. */
export const domainLocator: Omit<
  INodeProperties,
  "description" | "displayOptions" | "required" | "routing"
> = {
  displayName: "Domain",
  name: "domain",
  type: "resourceLocator",
  default: { mode: "list", value: "" },
  modes: [
    {
      displayName: "From List",
      name: "list",
      type: "list",
      typeOptions: { searchListMethod: "searchDomains", searchable: true },
    },
    {
      displayName: "By Hostname",
      name: "hostname",
      type: "string",
      placeholder: "go.example.com",
    },
  ],
};
