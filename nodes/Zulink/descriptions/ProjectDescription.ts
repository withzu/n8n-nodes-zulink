import type { INodeProperties, INodePropertyOptions } from "n8n-workflow";

import { rangeField } from "./RangeField";
import { unwrapData, versionedOperations } from "./shared";

const getAnalyticsOperation: INodePropertyOptions = {
  name: "Get Analytics",
  value: "getAnalytics",
  action: "Get the analytics of the project",
  description: "Totals, timeline and breakdowns of all clicks",
  routing: {
    request: { method: "GET", url: "/analytics" },
    output: { postReceive: unwrapData },
  },
};

/** Only in version 1: it describes the token, which no workflow needs. */
const getOperation: INodePropertyOptions = {
  name: "Get",
  value: "get",
  action: "Get the project of the token",
  description: "The project, the token's role, its permissions and the plan",
  routing: {
    request: { method: "GET", url: "/me" },
    output: { postReceive: unwrapData },
  },
};

export const projectOperations = versionedOperations(
  "project",
  { default: "getAnalytics", options: [getAnalyticsOperation] },
  { default: "get", options: [getOperation, getAnalyticsOperation] },
);

export const projectFields: INodeProperties[] = [
  {
    ...rangeField,
    displayOptions: {
      show: { resource: ["project"], operation: ["getAnalytics"] },
    },
  },
];
