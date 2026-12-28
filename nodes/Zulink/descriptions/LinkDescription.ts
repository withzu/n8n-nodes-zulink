import type { INodeProperties } from "n8n-workflow";

import { linkFilterFields } from "./LinkFilterFields";
import { linkLocator } from "./LocatorFields";
import { confirmDeletion, unwrapData } from "./shared";

const showFor = (operation: string[]) => ({
  show: { resource: ["link"], operation },
});

const linkPath = "=/links/{{ $parameter.linkId }}";

export const linkOperations: INodeProperties = {
  displayName: "Operation",
  name: "operation",
  type: "options",
  noDataExpression: true,
  displayOptions: { show: { resource: ["link"] } },
  default: "getAll",
  options: [
    {
      name: "Create",
      value: "create",
      action: "Create a link",
      routing: {
        request: { method: "POST", url: "/links" },
        output: { postReceive: unwrapData },
      },
    },
    {
      name: "Delete",
      value: "delete",
      action: "Delete a link",
      routing: {
        request: { method: "DELETE", url: linkPath },
        output: { postReceive: confirmDeletion },
      },
    },
    {
      name: "Get",
      value: "get",
      action: "Get a link",
      routing: {
        request: { method: "GET", url: linkPath },
        output: { postReceive: unwrapData },
      },
    },
    {
      name: "Get Analytics",
      value: "getAnalytics",
      action: "Get the daily clicks of a link",
      description: "Total and clicks per day of the last 15 days, oldest first",
      routing: {
        request: {
          method: "GET",
          url: "=/links/{{ $parameter.linkId }}/analytics",
        },
        output: { postReceive: unwrapData },
      },
    },
    {
      name: "Get Many",
      value: "getAll",
      action: "Get many links",
      routing: {
        request: { method: "GET", url: "/links" },
        send: { paginate: "={{ $parameter.returnAll }}" },
        operations: {
          pagination: {
            type: "generic",
            properties: {
              continue:
                "={{ $response.body.pagination.page * $response.body.pagination.pageSize < $response.body.pagination.totalCount }}",
              request: {
                // Replaces the whole query, so it repeats the search and filters.
                qs: {
                  query: "={{ $request.qs.query }}",
                  filters: "={{ $request.qs.filters }}",
                  page: "={{ ($response.body?.pagination?.page ?? 0) + 1 }}",
                  pageSize: 100,
                },
              },
            },
          },
        },
        output: { postReceive: unwrapData },
      },
    },
    {
      name: "Update",
      value: "update",
      action: "Update a link",
      routing: {
        request: { method: "PATCH", url: linkPath },
        output: { postReceive: unwrapData },
      },
    },
  ],
};

export const linkFields: INodeProperties[] = [
  {
    ...linkLocator,
    required: true,
    displayOptions: showFor(["delete", "get", "getAnalytics", "update"]),
  },
  {
    displayName: "Return All",
    name: "returnAll",
    type: "boolean",
    default: false,
    description: "Whether to return all results or only up to a given limit",
    displayOptions: showFor(["getAll"]),
  },
  {
    displayName: "Limit",
    name: "limit",
    type: "number",
    typeOptions: { minValue: 1, maxValue: 100 },
    default: 50,
    description: "Max number of results to return",
    displayOptions: {
      show: { resource: ["link"], operation: ["getAll"], returnAll: [false] },
    },
    routing: { send: { type: "query", property: "pageSize" } },
  },
  {
    displayName: "Search",
    name: "query",
    type: "string",
    default: "",
    description: "Free-text search over slug, destination and notes",
    displayOptions: showFor(["getAll"]),
    routing: { send: { type: "query", property: "query" } },
  },
  { ...linkFilterFields, displayOptions: showFor(["getAll"]) },
];
