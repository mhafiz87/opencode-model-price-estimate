/** Which provider groups are collapsed in the sidebar. Kept in durable storage. */
export type CollapsedMap = Readonly<Record<string, boolean>>;

export const isCollapsed = (collapsed: CollapsedMap, provider: string): boolean => collapsed[provider] === true;

/** Flip one group, leaving the others untouched. */
export function toggleOne(collapsed: CollapsedMap, provider: string): Record<string, boolean> {
  return { ...collapsed, [provider]: !isCollapsed(collapsed, provider) };
}

/** If any group is expanded, collapse all; otherwise expand all. */
export function toggleAll(collapsed: CollapsedMap, providers: readonly string[]): Record<string, boolean> {
  const collapse = providers.some((provider) => !isCollapsed(collapsed, provider));
  const next: Record<string, boolean> = {};
  for (const provider of providers) next[provider] = collapse;
  return next;
}
