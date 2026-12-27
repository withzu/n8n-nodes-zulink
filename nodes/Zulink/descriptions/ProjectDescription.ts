import type { INodeProperties } from "n8n-workflow";

import { unwrapData } from "./shared";

const analyticsRanges = [
  "12h",
  "24h",
  "3d",
  "7d",
  "15d",
  "30d",
  "3mo",
  "6mo",
  "1y",
  "2y",
];

export const projectOperations: INodeProperties = {
  displayName: "Operation",
  name: "operation",
  type: "options",
  noDataExpression: true,
  displayOptions: { show: { resource: ["project"] } },
  default: "get",
  options: [
    {
      name: "Get",
      value: "get",
      action: "Get the project of the token",
      description:
        "The project, the token's role, its permissions and the plan",
      routing: {
        request: { method: "GET", url: "/me" },
        output: { postReceive: unwrapData },
      },
    },
    {
      name: "Get Analytics",
      value: "getAnalytics",
      action: "Get the analytics of the project",
      description: "Totals, timeline and breakdowns of all clicks",
      routing: {
        request: { method: "GET", url: "/analytics" },
        output: { postReceive: unwrapData },
      },
    },
  ],
};

export const projectFields: INodeProperties[] = [
  {
    displayName: "Range",
    name: "range",
    type: "options",
    default: "3d",
    description: "Clamped to the analytics retention of the project's plan",
    options: analyticsRanges.map((range) => ({ name: range, value: range })),
    displayOptions: {
      show: { resource: ["project"], operation: ["getAnalytics"] },
    },
    routing: { send: { type: "query", property: "range" } },
  },
];
