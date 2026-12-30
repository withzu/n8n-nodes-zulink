import {
  type INodeType,
  type INodeTypeDescription,
  NodeConnectionTypes,
} from "n8n-workflow";

import {
  bioPageFields,
  bioPageOperations,
} from "./descriptions/BioPageDescription";
import {
  domainFields,
  domainOperations,
} from "./descriptions/DomainDescription";
import { linkFields, linkOperations } from "./descriptions/LinkDescription";
import { linkWriteFields } from "./descriptions/LinkWriteDescription";
import {
  projectFields,
  projectOperations,
} from "./descriptions/ProjectDescription";
import { addBioPageButton } from "./methods/addBioPageButton";
import { searchBioPages } from "./methods/searchBioPages";
import { searchDomainIds, searchDomains } from "./methods/searchDomains";
import { searchLinks } from "./methods/searchLinks";

/**
 * Mostly declarative node over the Zulink REST API. The credential's token is bound
 * to one project, so no operation asks for a project.
 */
export class Zulink implements INodeType {
  methods = {
    listSearch: { searchBioPages, searchDomainIds, searchDomains, searchLinks },
  };

  customOperations = { bioPage: { addButton: addBioPageButton } };

  description: INodeTypeDescription = {
    displayName: "Zulink",
    name: "zulink",
    icon: "file:zulink.svg",
    group: ["transform"],
    version: [1, 2],
    defaultVersion: 2,
    subtitle: '={{ $parameter["operation"] + ": " + $parameter["resource"] }}',
    description:
      "Create and manage short links, bio pages, domains and analytics in Zulink",
    defaults: { name: "Zulink" },
    usableAsTool: true,
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    credentials: [{ name: "zulinkApi", required: true }],
    requestDefaults: {
      baseURL: '={{$credentials.baseUrl.replace(/\\/+$/, "")}}/api/v1',
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    },
    properties: [
      {
        displayName: "Resource",
        name: "resource",
        type: "options",
        noDataExpression: true,
        default: "link",
        options: [
          { name: "Bio Page", value: "bioPage" },
          { name: "Domain", value: "domain" },
          { name: "Link", value: "link" },
          { name: "Project", value: "project" },
        ],
      },
      linkOperations,
      ...linkFields,
      ...linkWriteFields,
      bioPageOperations,
      ...bioPageFields,
      ...domainOperations,
      ...domainFields,
      ...projectOperations,
      ...projectFields,
    ],
  };
}
