// Checks the built node. Run `pnpm run build` first.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { describe, it } from "node:test";

const require = createRequire(import.meta.url);
const { Zulink } = require("../dist/nodes/Zulink/Zulink.node.js");
const { ZulinkTrigger } = require("../dist/nodes/Zulink/ZulinkTrigger.node.js");

/** Answers requests with `respond` and records them. */
const createContext = (respond, extra = {}) => {
  const requests = [];
  return {
    requests,
    getCredentials: async () => ({ baseUrl: "https://zulink.test/" }),
    getNode: () => ({ name: "Zulink", type: "zulink", parameters: {} }),
    helpers: {
      httpRequestWithAuthentication: async (_credential, options) => {
        requests.push(options);
        return respond(options, requests.length);
      },
    },
    ...extra,
  };
};

describe("Add Button", () => {
  const { addButton } = new Zulink().customOperations.bioPage;
  const parameters = {
    bioPageId: "page-1",
    label: "Video",
    icon: "",
    buttonKind: "url",
    url: "https://example.com/video",
    position: "top",
  };
  const run = (respond, { continueOnFail = false, ...values } = {}) => {
    const context = createContext(respond, {
      getInputData: () => [{ json: {} }],
      continueOnFail: () => continueOnFail,
      getNodeParameter: (name) => ({ ...parameters, ...values })[name],
    });
    return { context, result: addButton.call(context) };
  };
  const page = (buttons, updatedAt = "v1") => ({
    data: { id: "page-1", buttons, updatedAt },
  });
  const conflict = () => Object.assign(new Error("409"), { httpCode: "409" });

  it("keeps the buttons that are already there", async () => {
    const existing = { id: "b1", kind: "url", label: "Shop" };
    const { context, result } = run(() => page([existing]));
    await result;
    const [, patch] = context.requests;
    assert.equal(patch.method, "PATCH");
    assert.equal(patch.body.ifUpdatedAt, "v1");
    assert.deepEqual(patch.body.buttons, [
      {
        label: "Video",
        icon: null,
        kind: "url",
        url: "https://example.com/video",
      },
      existing,
    ]);
  });

  it("starts over when the page changed in between", async () => {
    const { context, result } = run(({ method }, count) => {
      if (method === "PATCH" && count === 2) throw conflict();
      return page([], count > 2 ? "v2" : "v1");
    });
    await result;
    assert.equal(context.requests.length, 4);
    assert.equal(context.requests[3].body.ifUpdatedAt, "v2");
  });

  it("gives up after three conflicts", async () => {
    const { context, result } = run(({ method }) => {
      if (method === "PATCH") throw conflict();
      return page([]);
    });
    await assert.rejects(result);
    assert.equal(context.requests.length, 6);
  });

  it("does not try to add a button to a full page", async () => {
    const { context, result } = run(() => page(Array(50).fill({})), {
      continueOnFail: true,
    });
    const [[{ json }]] = await result;
    assert.match(json.error, /50 buttons/);
    assert.equal(context.requests.length, 1);
  });
});

describe("Zulink Trigger", () => {
  const { poll } = new ZulinkTrigger();
  const link = (id, createdAt) => ({
    id,
    createdAt,
    shortUrl: `go.test/${id}`,
  });
  const setup = (
    respond,
    { state = {}, mode = "trigger", filters = {} } = {},
  ) =>
    createContext(respond, {
      getMode: () => mode,
      getNodeParameter: () => filters,
      getWorkflowStaticData: () => state,
    });
  const pageOf = (data, page = 1, totalCount = data.length) => ({
    data,
    pagination: { page, pageSize: 100, totalCount },
  });

  it("does not report links that existed before activation", async () => {
    const state = {};
    const context = setup(() => pageOf([link("a", "2026-01-01")]), { state });
    assert.equal(await poll.call(context), null);
    assert.equal(state.lastCreatedAt, "2026-01-01");
  });

  it("reports only new links, oldest first", async () => {
    const state = { lastCreatedAt: "2026-01-01" };
    const context = setup(
      () =>
        pageOf([
          link("c", "2026-01-03"),
          link("b", "2026-01-02"),
          link("a", "2026-01-01"),
        ]),
      { state },
    );
    const [items] = await poll.call(context);
    assert.deepEqual(
      items.map(({ json }) => json.id),
      ["b", "c"],
    );
    assert.equal(state.lastCreatedAt, "2026-01-03");
    assert.equal(await poll.call(context), null);
  });

  it("reads further pages until it reaches a known link", async () => {
    const context = setup(
      ({ qs }) =>
        qs.page === 1
          ? pageOf([link("c", "2026-01-03")], 1, 250)
          : pageOf([link("c", "2026-01-03"), link("a", "2026-01-01")], 2, 250),
      { state: { lastCreatedAt: "2026-01-01" } },
    );
    const [items] = await poll.call(context);
    assert.equal(items.length, 1);
    assert.equal(context.requests.length, 2);
  });

  it("sends the domain and tag as filters", async () => {
    const context = setup(() => pageOf([link("a", "2026-01-01")]), {
      mode: "manual",
      filters: { domain: { mode: "list", value: "go.test" }, tag: " sale " },
    });
    const [items] = await poll.call(context);
    assert.equal(items.length, 1);
    assert.deepEqual(
      JSON.parse(context.requests[0].qs.filters).map(({ field, values }) => [
        field,
        values,
      ]),
      [
        ["domain", ["go.test"]],
        ["tag", ["sale"]],
      ],
    );
  });
});

describe("Selection lists", () => {
  const { listSearch } = new Zulink().methods;

  it("searches links and offers the next page", async () => {
    const context = createContext(({ qs }) => ({
      data: [{ id: "a", shortUrl: "go.test/a" }],
      pagination: { page: qs.page, pageSize: 50, totalCount: 70 },
    }));
    const first = await listSearch.searchLinks.call(context, " sale ");
    assert.deepEqual(first, {
      results: [{ name: "go.test/a", value: "a" }],
      paginationToken: "2",
    });
    assert.equal(context.requests[0].qs.query, "sale");
    const last = await listSearch.searchLinks.call(context, "", "2");
    assert.equal(last.paginationToken, undefined);
  });

  it("finds bio pages by title and address", async () => {
    const url = "https://go.test/alex";
    const context = createContext(() => ({
      data: [
        { id: "a", title: "Alex", url },
        { id: "b", title: "Shop", url: "https://go.test/shop" },
      ],
    }));
    const { results } = await listSearch.searchBioPages.call(context, "ALEX");
    assert.deepEqual(results, [{ name: "Alex", value: "a", url }]);
  });

  it("also offers domains that are not verified, by ID", async () => {
    const context = createContext(() => ({
      data: [
        { id: "a", hostname: "go.test", status: "verified" },
        { id: "b", hostname: "new.test", status: "pending" },
      ],
    }));
    const { results } = await listSearch.searchDomainIds.call(context);
    assert.deepEqual(results, [
      { name: "go.test", value: "a" },
      { name: "new.test (pending)", value: "b" },
    ]);
  });
});
