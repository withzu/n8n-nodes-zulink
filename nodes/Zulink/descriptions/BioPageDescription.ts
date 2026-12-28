import type { INodeProperties } from "n8n-workflow";

import { bioPageButtonFields } from "./BioPageButtonFields";
import { bioPageUpdateFields } from "./BioPageUpdateFields";
import { domainLocator } from "./DomainField";
import { bioPageLocator } from "./LocatorFields";
import { rangeField } from "./RangeField";
import { bodyField, confirmDeletion, unwrapData } from "./shared";

const showFor = (operation: string[]) => ({
  show: { resource: ["bioPage"], operation },
});

const bioPagePath = "=/bio-pages/{{ $parameter.bioPageId }}";

export const bioPageOperations: INodeProperties = {
  displayName: "Operation",
  name: "operation",
  type: "options",
  noDataExpression: true,
  displayOptions: { show: { resource: ["bioPage"] } },
  default: "getAll",
  options: [
    {
      // Runs in methods/addBioPageButton, the API only replaces whole lists.
      name: "Add Button",
      value: "addButton",
      action: "Add a button to a bio page",
      description: "Keeps the buttons the page already has",
    },
    {
      name: "Create",
      value: "create",
      action: "Create a bio page",
      description: "The page is public right away",
      routing: {
        request: { method: "POST", url: "/bio-pages" },
        output: { postReceive: unwrapData },
      },
    },
    {
      name: "Delete",
      value: "delete",
      action: "Delete a bio page",
      description: "Permanent, the short links on it are kept",
      routing: {
        request: { method: "DELETE", url: bioPagePath },
        output: { postReceive: confirmDeletion },
      },
    },
    {
      name: "Get",
      value: "get",
      action: "Get a bio page",
      description: "The page with its buttons and look",
      routing: {
        request: { method: "GET", url: bioPagePath },
        output: { postReceive: unwrapData },
      },
    },
    {
      name: "Get Analytics",
      value: "getAnalytics",
      action: "Get the analytics of bio pages",
      description: "Views, visitors and used buttons of one page or all pages",
      routing: {
        request: {
          method: "GET",
          url: '=/bio-pages{{ $parameter.bioPageId ? "/" + $parameter.bioPageId : "" }}/analytics',
        },
        output: { postReceive: unwrapData },
      },
    },
    {
      name: "Get Many",
      value: "getAll",
      action: "Get many bio pages",
      description: "Every page with its URL and number of buttons",
      routing: {
        request: { method: "GET", url: "/bio-pages" },
        output: { postReceive: unwrapData },
      },
    },
    {
      name: "Update",
      value: "update",
      action: "Update a bio page",
      routing: {
        request: { method: "PATCH", url: bioPagePath },
        output: { postReceive: unwrapData },
      },
    },
  ],
};

export const bioPageFields: INodeProperties[] = [
  {
    ...bioPageLocator,
    required: true,
    displayOptions: showFor(["addButton", "delete", "get", "update"]),
  },
  {
    ...bioPageLocator,
    description: "Leave it empty for all bio pages of the project",
    displayOptions: showFor(["getAnalytics"]),
  },
  { ...rangeField, displayOptions: showFor(["getAnalytics"]) },
  {
    displayName: "Title",
    name: "title",
    type: "string",
    required: true,
    default: "",
    description: "The name at the top of the page, up to 80 characters",
    displayOptions: showFor(["create"]),
    routing: bodyField("title"),
  },
  {
    ...domainLocator,
    required: true,
    description: "A verified domain of the project",
    displayOptions: showFor(["create"]),
    routing: bodyField("domain"),
  },
  {
    displayName: "Slug",
    name: "slug",
    type: "string",
    default: "",
    placeholder: "e.g. alex",
    description: "Path under the domain. Empty is the domain root.",
    displayOptions: showFor(["create"]),
    routing: bodyField("slug"),
  },
  ...bioPageButtonFields.map((field) => ({
    ...field,
    displayOptions: {
      show: { ...showFor(["addButton"]).show, ...field.displayOptions?.show },
    },
  })),
  { ...bioPageUpdateFields, displayOptions: showFor(["update"]) },
];
