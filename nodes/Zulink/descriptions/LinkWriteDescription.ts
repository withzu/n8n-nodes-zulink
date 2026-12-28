import type { INodeProperties } from "n8n-workflow";

import { domainLocator } from "./DomainField";
import { linkOptionalFields } from "./LinkOptionalFields";
import { linkRemoveField } from "./LinkRemoveField";
import { bodyField } from "./shared";

const showFor = (operation: string) => ({
  show: { resource: ["link"], operation: [operation] },
});

const domainField: Omit<INodeProperties, "displayOptions" | "required"> = {
  ...domainLocator,
  description: "A verified domain of the project",
  routing: bodyField("domain"),
};

const slugField: Omit<INodeProperties, "displayOptions" | "required"> = {
  displayName: "Slug",
  name: "slug",
  type: "string",
  default: "",
  description:
    "Case-sensitive path under the domain, for example spring-sale. Empty is the domain root, or a random slug on the shared Zulink domain.",
  routing: bodyField("slug"),
};

const destinationField: Omit<INodeProperties, "displayOptions" | "required"> = {
  displayName: "Destination",
  name: "destination",
  type: "string",
  default: "",
  placeholder: "https://example.com/landing",
  routing: bodyField("destination"),
};

export const linkWriteFields: INodeProperties[] = [
  { ...domainField, required: true, displayOptions: showFor("create") },
  { ...slugField, displayOptions: showFor("create") },
  { ...destinationField, required: true, displayOptions: showFor("create") },
  {
    displayName: "Additional Fields",
    name: "additionalFields",
    type: "collection",
    placeholder: "Add Field",
    default: {},
    displayOptions: showFor("create"),
    options: linkOptionalFields,
  },
  {
    displayName: "Update Fields",
    name: "updateFields",
    type: "collection",
    placeholder: "Add Field",
    default: {},
    displayOptions: showFor("update"),
    options: [
      destinationField,
      domainField,
      slugField,
      {
        displayName: "If Updated At",
        name: "ifUpdatedAt",
        type: "string",
        default: "",
        description:
          "The updatedAt last read. The update fails instead of overwriting a concurrent change.",
        routing: bodyField("ifUpdatedAt"),
      },
      ...linkOptionalFields,
      linkRemoveField,
    ],
  },
];
