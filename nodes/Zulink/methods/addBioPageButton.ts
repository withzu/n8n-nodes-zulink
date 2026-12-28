import {
  type IDataObject,
  type IExecuteFunctions,
  type INodeExecutionData,
  type JsonObject,
  NodeApiError,
  NodeOperationError,
} from "n8n-workflow";

import { apiRequest } from "./apiRequest";

type BioPage = { buttons: IDataObject[]; updatedAt: string } & IDataObject;

/** The most buttons Zulink accepts on one page. */
const MAX_BUTTONS = 50;

const MAX_ATTEMPTS = 3;

/** Depending on the n8n version the status sits on the error or its response. */
function isConflict(error: unknown): boolean {
  const { httpCode, response } = error as {
    httpCode?: string | null;
    response?: { status?: number };
  };
  return Number(httpCode ?? response?.status) === 409;
}

function readButton(context: IExecuteFunctions, index: number): IDataObject {
  const read = (name: string, options = {}) =>
    context.getNodeParameter(name, index, "", options) as string;
  const base = { label: read("label"), icon: read("icon") || null };
  return read("buttonKind") === "link"
    ? {
        ...base,
        kind: "link",
        linkId: read("linkId", { extractValue: true }),
      }
    : { ...base, kind: "url", url: read("url") };
}

/** The API replaces the whole list, so the current buttons are sent along. */
async function addButton(
  context: IExecuteFunctions,
  index: number,
): Promise<IDataObject> {
  const id = context.getNodeParameter("bioPageId", index, "", {
    extractValue: true,
  }) as string;
  const path = `/bio-pages/${encodeURIComponent(id)}`;
  const button = readButton(context, index);
  const onTop = context.getNodeParameter("position", index) === "top";

  for (let attempt = 1; ; attempt += 1) {
    const { data: page } = (await apiRequest.call(context, path)) as {
      data: BioPage;
    };
    if (page.buttons.length >= MAX_BUTTONS) {
      throw new NodeOperationError(
        context.getNode(),
        `This bio page already has ${MAX_BUTTONS} buttons`,
        { itemIndex: index, description: "Remove one of them first." },
      );
    }
    const buttons = onTop
      ? [button, ...page.buttons]
      : [...page.buttons, button];
    try {
      const { data } = (await apiRequest.call(context, path, {
        method: "PATCH",
        body: { buttons, ifUpdatedAt: page.updatedAt },
      })) as { data: IDataObject };
      return data;
    } catch (error) {
      // Someone else changed the page in between, so start from its new state.
      if (attempt === MAX_ATTEMPTS || !isConflict(error)) {
        throw new NodeApiError(context.getNode(), error as JsonObject, {
          itemIndex: index,
        });
      }
    }
  }
}

/** One item after the other, so buttons for the same page do not collide. */
export async function addBioPageButton(
  this: IExecuteFunctions,
): Promise<INodeExecutionData[][]> {
  const results: INodeExecutionData[] = [];
  for (let index = 0; index < this.getInputData().length; index += 1) {
    const pairedItem = { item: index };
    try {
      results.push({ json: await addButton(this, index), pairedItem });
    } catch (error) {
      if (!this.continueOnFail()) {
        const options = { itemIndex: index };
        throw error instanceof NodeOperationError
          ? new NodeOperationError(this.getNode(), error, options)
          : new NodeApiError(this.getNode(), error as JsonObject, options);
      }
      results.push({ json: { error: (error as Error).message }, pairedItem });
    }
  }
  return [results];
}
