import type { INodeProperties } from "n8n-workflow";

import { domainIdLocator } from "./LocatorFields";
import { unwrapData } from "./shared";

const domainPath = "=/domains/{{ $parameter.domainId }}";

export const domainOperations: INodeProperties = {
  displayName: "Operation",
  name: "operation",
  type: "options",
  noDataExpression: true,
  displayOptions: { show: { resource: ["domain"] } },
  default: "getAll",
  options: [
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
  ],
};

export const domainFields: INodeProperties[] = [
  {
    ...domainIdLocator,
    required: true,
    displayOptions: {
      show: { resource: ["domain"], operation: ["get"] },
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
