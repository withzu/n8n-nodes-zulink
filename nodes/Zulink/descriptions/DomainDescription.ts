import type { INodeProperties } from "n8n-workflow";

import { confirmDeletion, unwrapData } from "./shared";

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
    {
      name: "Remove",
      value: "delete",
      action: "Remove a domain",
      routing: {
        request: { method: "DELETE", url: domainPath },
        output: { postReceive: confirmDeletion },
      },
    },
  ],
};

export const domainFields: INodeProperties[] = [
  {
    displayName: "Domain ID",
    name: "domainId",
    type: "string",
    required: true,
    default: "",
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
