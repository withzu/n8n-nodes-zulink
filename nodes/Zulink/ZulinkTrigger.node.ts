import {
  type INodeType,
  type INodeTypeDescription,
  NodeConnectionTypes,
} from "n8n-workflow";

import { domainLocator } from "./descriptions/DomainField";
import { pollNewLinks } from "./methods/pollNewLinks";
import { searchDomains } from "./methods/searchDomains";

/** Polls, because the Zulink API has no webhooks. */
export class ZulinkTrigger implements INodeType {
  methods = { listSearch: { searchDomains } };

  poll = pollNewLinks;

  description: INodeTypeDescription = {
    displayName: "Zulink Trigger",
    name: "zulinkTrigger",
    icon: "file:zulink.svg",
    group: ["trigger"],
    version: 1,
    subtitle: "New link",
    description: "Starts the workflow when a short link is created in Zulink",
    defaults: { name: "Zulink Trigger" },
    polling: true,
    inputs: [],
    outputs: [NodeConnectionTypes.Main],
    credentials: [{ name: "zulinkApi", required: true }],
    properties: [
      {
        displayName: "Filters",
        name: "filters",
        type: "collection",
        placeholder: "Add Filter",
        default: {},
        description: "Without a filter, every new link starts the workflow",
        options: [
          { ...domainLocator, description: "Only links on this domain" },
          {
            displayName: "Tag",
            name: "tag",
            type: "string",
            default: "",
            description: "Only links that have this tag when they are found",
          },
        ],
      },
    ],
  };
}
