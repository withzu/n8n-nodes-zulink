import type { INodeProperties } from "n8n-workflow";

const rangeNames = {
  "12h": "Last 12 Hours",
  "24h": "Last 24 Hours",
  "3d": "Last 3 Days",
  "7d": "Last 7 Days",
  "15d": "Last 15 Days",
  "30d": "Last 30 Days",
  "3mo": "Last 3 Months",
  "6mo": "Last 6 Months",
  "1y": "Last Year",
  "2y": "Last 2 Years",
};

/** The time window of every analytics operation that lets you choose one. */
export const rangeField: Omit<INodeProperties, "displayOptions"> = {
  displayName: "Range",
  name: "range",
  type: "options",
  default: "3d",
  description:
    "If the plan does not keep the numbers that long, a shorter range is used. The result names it.",
  options: Object.entries(rangeNames).map(([value, name]) => ({ name, value })),
  routing: { send: { type: "query", property: "range" } },
};
