import type { INodeProperties, INodePropertyOptions } from "n8n-workflow";

import { domainIdLocator } from "./LocatorFields";
import { confirmDeletion, unwrapData, versionedOperations } from "./shared";

const domainPath = "=/domains/{{ $parameter.domainId }}";

const operations: INodePropertyOptions[] = [
  {
    name: "Add",
    value: "create",
    action: "Add a domain",
    description: "The result lists the DNS records required for verification",
    routing: {
      request: { method: "POST", url: "/domains" },
      output: { postReceive: unwrapData },
    },
  },
  {
    name: "Get",
    value: "get",
    action: "Get a domain",
    description: "Its verification status and DNS records",
    routing: {
      request: { method: "GET", url: domainPath },
      output: { postReceive: unwrapData },
    },
  },
  {
    name: "Get Many",
    value: "getAll",
    action: "Get many domains",
    routing: {
      request: { method: "GET", url: "/domains" },
      output: { postReceive: unwrapData },
    },
  },
];

/** Only in version 1: it also deletes every link and bio page on the domain. */
const removeOperation: INodePropertyOptions = {
  name: "Remove",
  value: "delete",
  action: "Remove a domain",
  description: "Also deletes every short link and bio page on it",
  routing: {
    request: { method: "DELETE", url: domainPath },
    output: { postReceive: confirmDeletion },
  },
};

export const domainOperations = versionedOperations(
  "domain",
  { default: "getAll", options: operations },
  { default: "getAll", options: [...operations, removeOperation] },
);

export const domainFields: INodeProperties[] = [
  {
    ...domainIdLocator,
    required: true,
    displayOptions: {
      show: { resource: ["domain"], operation: ["get", "delete"] },
    },
  },
  {
    displayName: "Hostname",
    name: "hostname",
    type: "string",
    required: true,
    default: "",
    placeholder: "go.example.com",
    displayOptions: { show: { resource: ["domain"], operation: ["create"] } },
    routing: { send: { type: "body", property: "hostname" } },
  },
];
