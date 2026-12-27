import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  Icon,
  INodeProperties,
} from "n8n-workflow";

export class ZulinkApi implements ICredentialType {
  name = "zulinkApi";

  displayName = "Zulink API";

  icon: Icon = "file:../nodes/Zulink/zulink.svg";

  documentationUrl = "https://docs.zulink.co";

  properties: INodeProperties[] = [
    {
      displayName: "API Token",
      name: "apiToken",
      type: "string",
      typeOptions: { password: true },
      default: "",
      required: true,
      description:
        "A project API token (zurl_…) from Project settings → API tokens. It is bound to one project.",
    },
    {
      displayName: "Base URL",
      name: "baseUrl",
      type: "string",
      default: "https://zulink.co",
      description: "Only change this for a self-hosted or staging instance",
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: "generic",
    properties: {
      headers: { Authorization: "=Bearer {{$credentials.apiToken}}" },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: '={{$credentials.baseUrl.replace(/\\/+$/, "")}}/api/v1',
      url: "/me",
    },
  };
}
