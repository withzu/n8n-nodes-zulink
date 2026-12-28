import type { INodeProperties } from "n8n-workflow";

import { linkAppFields } from "./LinkAppFields";
import { linkRuleFields } from "./LinkRuleFields";
import { linkSplitFields } from "./LinkSplitFields";
import { bodyField } from "./shared";

const utmFields: INodeProperties[] = [
  "source",
  "medium",
  "campaign",
  "term",
  "content",
  "referral",
].map((key) => ({
  displayName: `UTM ${key[0]!.toUpperCase()}${key.slice(1)}`,
  name: `utm${key[0]!.toUpperCase()}${key.slice(1)}`,
  type: "string",
  default: "",
  routing: bodyField(`utm.${key}`),
}));

const advancedFields: INodeProperties[] = [
  ["cloaked", "Cloaked", "Show the destination under the short URL"],
  ["indexable", "Indexable", "Allow search engines to index the short link"],
  ["blockBots", "Block Bots", "Refuse known bots and crawlers"],
].map(([key, displayName, description]) => ({
  displayName: displayName!,
  name: key!,
  type: "boolean",
  default: false,
  description,
  routing: bodyField(`advanced.${key}`),
}));

/** Optional link settings, shared by create and update. */
export const linkOptionalFields: INodeProperties[] = [
  {
    displayName: "Notes",
    name: "notes",
    type: "string",
    default: "",
    routing: bodyField("notes"),
  },
  {
    displayName: "Tags",
    name: "tags",
    type: "string",
    default: "",
    description: "Comma-separated, replaces the current tags",
    routing: bodyField(
      "tags",
      '={{ $value.split(",").map((tag) => tag.trim()).filter(Boolean) }}',
    ),
  },
  {
    displayName: "Expires At",
    name: "expiresAt",
    type: "dateTime",
    default: "",
    routing: bodyField("expiresAt", "={{ new Date($value).toISOString() }}"),
  },
  {
    displayName: "Click Limit",
    name: "clickLimit",
    type: "number",
    typeOptions: { minValue: 1 },
    default: 1,
    description:
      "Expires the link after this many clicks, counting the clicks it already has",
    routing: bodyField("clickLimit"),
  },
  {
    displayName: "After Expiry",
    name: "expiredFallbackAction",
    type: "options",
    default: "notFound",
    options: [
      { name: "Treat Like an Unknown Link", value: "notFound" },
      { name: "Redirect to URL", value: "redirect" },
    ],
    description:
      "What visitors get once the link expired by date or click limit. An unknown link shows the domain's catch-all URL or a 404.",
    routing: bodyField("expiredFallback.action"),
  },
  {
    displayName: "After Expiry URL",
    name: "expiredFallbackUrl",
    type: "string",
    default: "",
    description: "The page for the Redirect to URL option after expiry",
    routing: bodyField("expiredFallback.url"),
  },
  {
    displayName: "Password",
    name: "password",
    type: "string",
    typeOptions: { password: true },
    default: "",
    description: "Visitors must enter it before they are redirected",
    routing: bodyField(
      "security",
      '={{ { "action": "set", "password": $value } }}',
    ),
  },
  ...linkAppFields,
  ...utmFields,
  ...advancedFields,
  ...linkSplitFields,
  ...linkRuleFields,
];
