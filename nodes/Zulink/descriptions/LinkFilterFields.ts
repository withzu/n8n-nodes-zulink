import type { INodeProperties } from "n8n-workflow";

import { sendLinkFilters, settingFilters } from "../methods/sendLinkFilters";
import { domainLocator } from "./DomainField";

export const linkFilterFields: INodeProperties = {
  displayName: "Filters",
  name: "filters",
  type: "collection",
  placeholder: "Add Filter",
  default: {},
  description: "Only links that match every filter are returned",
  routing: { send: { preSend: [sendLinkFilters] } },
  options: [
    { ...domainLocator, description: "Only links on this domain" },
    {
      displayName: "Tags",
      name: "tags",
      type: "string",
      default: "",
      description:
        "Separated by commas, matches links with at least one of them",
    },
    {
      displayName: "Excluded Tags",
      name: "excludedTags",
      type: "string",
      default: "",
      description: "Separated by commas, leaves out links with any of them",
    },
    {
      displayName: "Expires After",
      name: "expiresAfter",
      type: "dateTime",
      default: "",
    },
    {
      displayName: "Expires Before",
      name: "expiresBefore",
      type: "dateTime",
      default: "",
      description:
        "Includes links that already expired, combine it with Expires After to leave them out",
    },
    ...Object.entries(settingFilters).map(
      ([name, displayName]): INodeProperties => ({
        displayName,
        name,
        type: "boolean",
        default: true,
      }),
    ),
  ],
};
