import type { INodeProperties } from "n8n-workflow";

import { rangeField } from "./RangeField";
import { unwrapData } from "./shared";

export const projectOperations: INodeProperties = {
  displayName: "Operation",
  name: "operation",
  type: "options",
  noDataExpression: true,
  displayOptions: { show: { resource: ["project"] } },
  default: "getAnalytics",
  options: [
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
    ...rangeField,
    displayOptions: {
      show: { resource: ["project"], operation: ["getAnalytics"] },
    },
  },
];
