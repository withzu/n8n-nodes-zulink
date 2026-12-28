import type {
  IDataObject,
  IExecuteSingleFunctions,
  IHttpRequestOptions,
  INodeProperties,
} from "n8n-workflow";

/** What the API expects in a patch to remove each setting. */
const removals = {
  abTest: { ab: { variants: [] } },
  clickLimit: { clickLimit: null },
  countryRestriction: { countryRestriction: { enabled: false } },
  expiresAt: { expiresAt: null },
  openGraph: {
    openGraph: {
      title: null,
      description: null,
      imageUrl: null,
      designId: null,
    },
  },
  password: { security: { action: "disable" } },
  targeting: { targeting: [] },
} satisfies Record<string, IDataObject>;

type RemovableSetting = keyof typeof removals;

/** Runs after the other fields were added, so removing a setting wins. */
export async function removeSettings(
  this: IExecuteSingleFunctions,
  requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
  const settings = this.getNodeParameter(
    "updateFields.removeSettings",
    [],
  ) as RemovableSetting[];
  const body = Object.assign(
    {},
    requestOptions.body,
    ...settings.map((setting) => removals[setting]),
  ) as IDataObject;
  return { ...requestOptions, body };
}

export const linkRemoveField: INodeProperties = {
  displayName: "Remove Settings",
  name: "removeSettings",
  type: "multiOptions",
  default: [],
  options: [
    { name: "A/B Test", value: "abTest" },
    { name: "Click Limit", value: "clickLimit" },
    { name: "Country Restriction", value: "countryRestriction" },
    { name: "Custom Preview", value: "openGraph" },
    { name: "Expiry Date", value: "expiresAt" },
    { name: "Password", value: "password" },
    { name: "Targeting", value: "targeting" },
  ],
  description:
    "Settings to remove from the link. Wins over a new value for the same setting.",
  routing: { send: { preSend: [removeSettings] } },
};
