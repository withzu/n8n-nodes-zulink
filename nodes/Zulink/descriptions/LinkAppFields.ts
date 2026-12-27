import type { INodeProperties } from "n8n-workflow";

import { bodyField } from "./shared";

/** Opening links in native apps and leaving in-app browsers. */
export const linkAppFields: INodeProperties[] = [
  {
    displayName: "Open in App",
    name: "openInApp",
    type: "boolean",
    default: false,
    description:
      "Whether supported destinations such as YouTube, Spotify or Amazon open in their native app on iOS and Android",
    routing: bodyField("openInApp"),
  },
  {
    displayName: "App Fallback",
    name: "appFallbackAction",
    type: "options",
    default: "browser",
    options: [
      { name: "Open Destination in Browser", value: "browser" },
      { name: "Open App Store or Google Play", value: "store" },
      { name: "Open Custom URL", value: "url" },
    ],
    description: "Where visitors without the app go while Open in App is on",
    routing: bodyField("appFallback.action"),
  },
  {
    displayName: "App Fallback URL",
    name: "appFallbackUrl",
    type: "string",
    default: "",
    description: "The page for the Open Custom URL fallback",
    routing: bodyField("appFallback.url"),
  },
  {
    displayName: "Open in Device Browser",
    name: "openInBrowser",
    type: "boolean",
    default: false,
    description:
      "Whether visitors inside in-app browsers such as Instagram's or TikTok's are handed to the device's own browser",
    routing: bodyField("openInBrowser"),
  },
];
