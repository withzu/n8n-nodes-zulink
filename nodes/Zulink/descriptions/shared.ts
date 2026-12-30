import type {
  INodeProperties,
  INodePropertyOptions,
  PostReceiveAction,
} from "n8n-workflow";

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

/**
 * The operations of a resource. Workflows saved with version 1 of the node keep
 * the operations and the default they were built with.
 */
export function versionedOperations(
  resource: string,
  current: { default: string; options: INodePropertyOptions[] },
  version1: { default: string; options: INodePropertyOptions[] },
): INodeProperties[] {
  const property = {
    displayName: "Operation",
    name: "operation",
    type: "options" as const,
    noDataExpression: true,
  };
  const showFor = (version: [1] | [{ _cnd: { gte: 2 } }]) => ({
    show: { resource: [resource], "@version": version },
  });
  return [
    { ...property, ...version1, displayOptions: showFor([1]) },
    {
      ...property,
      ...current,
      displayOptions: showFor([{ _cnd: { gte: 2 } }]),
    },
  ];
}
