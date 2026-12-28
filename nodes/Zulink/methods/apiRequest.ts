import type {
  IDataObject,
  IExecuteFunctions,
  IHttpRequestMethods,
  ILoadOptionsFunctions,
  IPollFunctions,
} from "n8n-workflow";

type Context = IExecuteFunctions | ILoadOptionsFunctions | IPollFunctions;

type RequestOptions = {
  method?: IHttpRequestMethods;
  qs?: IDataObject;
  body?: IDataObject;
};

/** For the few requests that are not described declaratively. */
export async function apiRequest<T>(
  this: Context,
  url: string,
  options: RequestOptions = {},
): Promise<T> {
  const { baseUrl } = await this.getCredentials<{ baseUrl: string }>(
    "zulinkApi",
  );
  return (await this.helpers.httpRequestWithAuthentication.call(
    this,
    "zulinkApi",
    {
      ...options,
      baseURL: `${baseUrl.replace(/\/+$/, "")}/api/v1`,
      url,
      json: true,
    },
  )) as T;
}

export type LinkPage = {
  data: ({ id: string; shortUrl: string; createdAt: string } & IDataObject)[];
  pagination: { page: number; pageSize: number; totalCount: number };
};

export const hasNextPage = ({ pagination }: LinkPage) =>
  pagination.page * pagination.pageSize < pagination.totalCount;
