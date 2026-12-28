import type { INodeProperties } from "n8n-workflow";

import { bodyField } from "./shared";

const destination: INodeProperties = {
  displayName: "Destination",
  name: "destination",
  type: "string",
  default: "",
  placeholder: "https://example.com/landing",
  description: "Each rule needs its own destination",
};

const targetingRules: INodeProperties = {
  displayName: "Targeting Rules",
  name: "targetingRules",
  type: "fixedCollection",
  typeOptions: { multipleValues: true },
  placeholder: "Add Rule",
  default: {},
  description:
    "Sends matching visitors to another destination, everyone else to the link's own. Replaces all current rules.",
  options: [
    {
      displayName: "Rule",
      name: "rules",
      values: [
        {
          displayName: "Match By",
          name: "type",
          type: "options",
          default: "geo",
          options: [
            { name: "Country", value: "geo" },
            { name: "Device Language", value: "language" },
            { name: "Operating System", value: "os" },
            { name: "Region", value: "region" },
          ],
        },
        {
          displayName: "Operating System",
          name: "os",
          type: "options",
          default: "ios",
          options: [
            { name: "Android", value: "android" },
            { name: "iOS", value: "ios" },
            { name: "Linux", value: "linux" },
            { name: "macOS", value: "macos" },
            { name: "Windows", value: "windows" },
          ],
          displayOptions: { show: { type: ["os"] } },
        },
        {
          displayName: "Value",
          name: "value",
          type: "string",
          default: "",
          placeholder: "e.g. DE",
          description:
            "A country code such as DE, a language code such as de, or a region with its country and English name such as DE:Bavaria",
          displayOptions: { hide: { type: ["os"] } },
        },
        destination,
      ],
    },
  ],
  routing: bodyField(
    "targeting",
    '={{ ($value.rules ?? []).map((rule) => ({ type: rule.type, value: rule.type === "os" ? rule.os : rule.value, destination: rule.destination })) }}',
  ),
};

const abVariants: INodeProperties = {
  displayName: "A/B Test Variants",
  name: "abVariants",
  type: "fixedCollection",
  typeOptions: { multipleValues: true },
  placeholder: "Add Variant",
  default: {},
  description:
    "Splits visitors between two to four destinations. Replaces the current test.",
  options: [
    {
      displayName: "Variant",
      name: "variants",
      values: [
        {
          displayName: "Destination",
          name: "destination",
          type: "string",
          default: "",
          placeholder: "https://example.com/variant-a",
        },
        {
          displayName: "Share (%)",
          name: "split",
          type: "number",
          typeOptions: { minValue: 0, maxValue: 100 },
          default: 50,
          description: "The shares of all variants add up to 100",
        },
      ],
    },
  ],
  routing: bodyField(
    "ab.variants",
    "={{ ($value.variants ?? []).map((variant) => ({ url: variant.destination, split: variant.split })) }}",
  ),
};

/** Targeting and A/B tests as forms. Their JSON fields take whole lists. */
export const linkSplitFields: INodeProperties[] = [
  targetingRules,
  abVariants,
  {
    displayName: "A/B Test Ends At",
    name: "abCompletionAt",
    type: "dateTime",
    default: "",
    description: "Needs A/B Test Variants in the same step",
    routing: bodyField(
      "ab.completionAt",
      "={{ $value ? new Date($value).toISOString() : null }}",
    ),
  },
];
