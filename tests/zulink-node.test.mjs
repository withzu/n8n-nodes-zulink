// Checks the built node. Run `pnpm run build` first.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { describe, it } from "node:test";

import { analyticsRanges } from "zulink";

const require = createRequire(import.meta.url);
const { Zulink } = require("../dist/nodes/Zulink/Zulink.node.js");
const {
  removeSettings,
} = require("../dist/nodes/Zulink/descriptions/LinkRemoveField.js");
const {
  sendLinkFilters,
} = require("../dist/nodes/Zulink/methods/sendLinkFilters.js");

const node = new Zulink();
const { properties } = node.description;
const property = (name) => properties.find((entry) => entry.name === name);
const operationsOf = (resource) =>
  properties.find(
    (entry) =>
      entry.name === "operation" &&
      entry.displayOptions.show.resource.includes(resource),
  ).options;
const withParameter = (value) => ({ getNodeParameter: () => value });

describe("Zulink node", () => {
  it("routes every operation of every resource to a request or a method", () => {
    for (const { value } of property("resource").options) {
      for (const operation of operationsOf(value)) {
        const isCustom = node.customOperations[value]?.[operation.value];
        assert.ok(
          isCustom || operation.routing.request.url,
          `${value}: ${operation.name}`,
        );
      }
    }
  });

  it("offers exactly the analytics ranges of the API", () => {
    const ranges = property("range").options.map(({ value }) => value);
    assert.deepEqual(ranges, [...analyticsRanges]);
  });

  it("sends the domain as n8n extracts it from the resource locator", () => {
    const { type, routing } = property("domain");
    assert.equal(type, "resourceLocator");
    assert.deepEqual(routing.send, { type: "body", property: "domain" });
  });

  it("keeps the search and filters on every page of Return All", () => {
    const { routing } = operationsOf("link").find(
      ({ value }) => value === "getAll",
    );
    const { qs } = routing.operations.pagination.properties.request;
    assert.equal(qs.query, "={{ $request.qs.query }}");
    assert.equal(qs.filters, "={{ $request.qs.filters }}");
  });

  it("has a search for every list it offers", () => {
    const locators = properties.filter(
      ({ type }) => type === "resourceLocator",
    );
    assert.ok(locators.length > 0);
    for (const { name, modes } of locators) {
      const { searchListMethod } = modes[0].typeOptions;
      assert.ok(node.methods.listSearch[searchListMethod], name);
    }
  });
});

describe("Link requests", () => {
  it("removes settings even when a new value is set", async () => {
    const { body } = await removeSettings.call(
      withParameter(["clickLimit", "expiresAt", "password"]),
      { url: "/links/1", body: { notes: "kept", clickLimit: 5 } },
    );
    assert.deepEqual(body, {
      notes: "kept",
      clickLimit: null,
      expiresAt: null,
      security: { action: "disable" },
    });
  });

  it("sends the filters as JSON and skips empty ones", async () => {
    const { qs } = await sendLinkFilters.call(
      withParameter({
        domain: { mode: "list", value: "go.example.com" },
        tags: "sale, spring",
        excludedTags: " ",
        expiresAfter: "2026-12-27T00:00:00.000Z",
        password: false,
      }),
      { url: "/links", qs: { pageSize: 50 } },
    );
    assert.equal(qs.pageSize, 50);
    assert.deepEqual(
      JSON.parse(qs.filters).map(({ field, operator, values }) => [
        field,
        operator,
        values,
      ]),
      [
        ["domain", "is_any_of", ["go.example.com"]],
        ["tag", "is_any_of", ["sale", "spring"]],
        ["expiry", "after", ["2026-12-27T00:00:00.000Z"]],
        ["password", "is", ["false"]],
      ],
    );
  });

  it("offers only verified domains that match the search", async () => {
    const context = {
      getCredentials: async () => ({ baseUrl: "https://zulink.test/" }),
      helpers: {
        httpRequestWithAuthentication: async () => ({
          data: [
            { hostname: "go.example.com", status: "verified" },
            { hostname: "new.example.com", status: "pending" },
            { hostname: "zlnk.test", status: "verified" },
          ],
        }),
      },
    };
    const { results } = await node.methods.listSearch.searchDomains.call(
      context,
      "Example",
    );
    assert.deepEqual(results, [
      { name: "go.example.com", value: "go.example.com" },
    ]);
  });
});
