import type { INodeProperties } from "n8n-workflow";

import { domainLocator } from "./DomainField";
import { bodyField } from "./shared";

const colorFields: INodeProperties[] = [
  ["textColor", "Text Color", "Color of title and description"],
  ["buttonColor", "Button Color", "Color of the buttons"],
  ["buttonTextColor", "Button Text Color", "Color of the text on the buttons"],
].map(([key, displayName, description]) => ({
  displayName: displayName!,
  name: key!,
  type: "color",
  default: "#111827",
  description,
  routing: bodyField(`theme.${key}`),
}));

export const bioPageUpdateFields: INodeProperties = {
  displayName: "Update Fields",
  name: "updateFields",
  type: "collection",
  placeholder: "Add Field",
  default: {},
  options: [
    {
      displayName: "Background",
      name: "background",
      type: "string",
      default: "",
      placeholder: "e.g. #F5F5F2",
      description: "A hex color or a CSS gradient",
      routing: bodyField("theme.background"),
    },
    ...colorFields,
    {
      displayName: "Buttons (JSON)",
      name: "buttons",
      type: "json",
      default: "[]",
      description:
        "Replaces all buttons. Take the list from Get and keep the ID of each button that stays, or its statistics are lost.",
      routing: bodyField(
        "buttons",
        '={{ typeof $value === "string" ? JSON.parse($value) : $value }}',
      ),
    },
    {
      displayName: "Description",
      name: "description",
      type: "string",
      default: "",
      description:
        "The text below the title, up to 300 characters. Empty removes it.",
      routing: bodyField("description"),
    },
    {
      ...domainLocator,
      description: "Moves the page, the old address stops working",
      routing: bodyField("domain"),
    },
    {
      displayName: "If Updated At",
      name: "ifUpdatedAt",
      type: "string",
      default: "",
      description:
        "The updatedAt last read. The update fails instead of overwriting a concurrent change.",
      routing: bodyField("ifUpdatedAt"),
    },
    {
      displayName: "Sensitive Content",
      name: "sensitiveContent",
      type: "boolean",
      default: false,
      description:
        "Whether visitors confirm that they are adults before they see the page",
      routing: bodyField("sensitiveContent"),
    },
    {
      displayName: "Slug",
      name: "slug",
      type: "string",
      default: "",
      description:
        "Path under the domain, empty is the domain root. The old address stops working.",
      routing: bodyField("slug"),
    },
    {
      displayName: "Theme",
      name: "themePreset",
      type: "string",
      default: "",
      placeholder: "e.g. aurora",
      description:
        "The name of a ready-made look such as clean, ember, aurora, editorial or brutal. Colors you add are applied on top.",
      routing: bodyField("theme.preset"),
    },
    {
      displayName: "Title",
      name: "title",
      type: "string",
      default: "",
      description: "Up to 80 characters",
      routing: bodyField("title"),
    },
  ],
};
