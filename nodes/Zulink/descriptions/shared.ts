import type { PostReceiveAction } from "n8n-workflow";

/** Every success body wraps its payload in `data`. */
export const unwrapData: PostReceiveAction[] = [
  { type: "rootProperty", properties: { property: "data" } },
];

/** `DELETE` answers 204 without a body; emit a confirmation item instead. */
export const confirmDeletion: PostReceiveAction[] = [
  { type: "set", properties: { value: '={{ { "deleted": true } }}' } },
];

/** Sends a parameter as a (dot-notated) body property, optionally transformed. */
export const bodyField = (property: string, value?: string) => ({
  send: { type: "body" as const, property, ...(value ? { value } : {}) },
});
