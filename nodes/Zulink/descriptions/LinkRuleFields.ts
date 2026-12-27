import type { INodeProperties } from "n8n-workflow";

import { bodyField } from "./shared";

const parseJson =
  '={{ typeof $value === "string" ? JSON.parse($value) : $value }}';
const splitList =
  '={{ $value.split(",").map((item) => item.trim()).filter(Boolean) }}';

/** Open Graph, country restriction, targeting and A/B settings of a link. */
export const linkRuleFields: INodeProperties[] = [
  {
    displayName: "Open Graph Title",
    name: "openGraphTitle",
    type: "string",
    default: "",
    routing: bodyField("openGraph.title"),
  },
  {
    displayName: "Open Graph Description",
    name: "openGraphDescription",
    type: "string",
    default: "",
    routing: bodyField("openGraph.description"),
  },
  {
    displayName: "Open Graph Image URL",
    name: "openGraphImageUrl",
    type: "string",
    default: "",
    routing: bodyField("openGraph.imageUrl"),
  },
  {
    displayName: "Open Graph Design ID",
    name: "openGraphDesignId",
    type: "string",
    default: "",
    description:
      "Renders the preview image from an Open Graph design of the project",
    routing: bodyField("openGraph.designId"),
  },
  {
    displayName: "Country Restriction Enabled",
    name: "countryRestrictionEnabled",
    type: "boolean",
    default: false,
    description:
      "Whether only visitors from the allowed countries may open the link",
    routing: bodyField("countryRestriction.enabled"),
  },
  {
    displayName: "Allowed Countries",
    name: "countryRestrictionCountries",
    type: "string",
    default: "",
    placeholder: "DE, AT, CH",
    description: "Comma-separated ISO country codes",
    routing: bodyField("countryRestriction.countries", splitList),
  },
  {
    displayName: "Blocked Visitor Action",
    name: "countryRestrictionAction",
    type: "options",
    default: "notFound",
    options: [
      { name: "Treat Like an Unknown Link", value: "notFound" },
      { name: "Redirect to URL", value: "redirect" },
    ],
    description:
      "What visitors from other countries get. An unknown link shows the domain's catch-all URL or a 404.",
    routing: bodyField("countryRestriction.action"),
  },
  {
    displayName: "Blocked Visitor URL",
    name: "countryRestrictionUrl",
    type: "string",
    default: "",
    description: "The page for the Redirect to URL option",
    routing: bodyField("countryRestriction.url"),
  },
  {
    displayName: "Targeting (JSON)",
    name: "targeting",
    type: "json",
    default: "[]",
    description:
      'Replaces all rules, e.g. [{"type": "geo", "value": "DE", "destination": "https://example.de"}]. Type geo takes a country code, region a country and region such as DE:Bavaria, language a device language such as de, os one of ios, android, windows, macos, linux.',
    routing: bodyField("targeting", parseJson),
  },
  {
    displayName: "A/B Test (JSON)",
    name: "ab",
    type: "json",
    default: '{ "variants": [] }',
    description:
      "Splits visitors between at least two destinations, the splits add up to 100. An optional completionAt takes the ISO date the test ends.",
    // Not in the description: n8n's linter would turn the key into "URL".
    hint: 'E.g. {"variants": [{"url": "https://a.example", "split": 50}, {"url": "https://b.example", "split": 50}]}',
    routing: bodyField("ab", parseJson),
  },
];
