import type { INodeProperties } from "n8n-workflow";

import { linkLocator } from "./LocatorFields";

/** What Add Button asks for, read by methods/addBioPageButton. */
export const bioPageButtonFields: INodeProperties[] = [
  {
    displayName: "Label",
    name: "label",
    type: "string",
    required: true,
    default: "",
    description: "The text on the button, up to 80 characters",
  },
  {
    displayName: "Button Opens",
    name: "buttonKind",
    type: "options",
    default: "url",
    options: [
      { name: "Short Link", value: "link" },
      { name: "URL", value: "url" },
    ],
  },
  {
    displayName: "URL",
    name: "url",
    type: "string",
    required: true,
    default: "",
    placeholder: "https://example.com/video",
    displayOptions: { show: { buttonKind: ["url"] } },
  },
  {
    ...linkLocator,
    required: true,
    description: "A short link of the project",
    displayOptions: { show: { buttonKind: ["link"] } },
  },
  {
    displayName: "Position",
    name: "position",
    type: "options",
    default: "top",
    options: [
      { name: "Bottom", value: "bottom" },
      { name: "Top", value: "top" },
    ],
  },
  {
    displayName: "Icon",
    name: "icon",
    type: "string",
    default: "",
    placeholder: "e.g. IconBrandYoutube",
    description:
      'The name of a <a href="https://tabler.io/icons">Tabler icon</a>, or Favicon for the icon of the website',
  },
];
