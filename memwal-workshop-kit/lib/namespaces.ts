/**
 * Shared between the client (app/page.tsx) and the server actions
 * (app/actions.ts). Lives outside actions.ts because a "use server" file may
 * only export async functions — a plain const export there breaks across the
 * client/server boundary instead of erroring at build time.
 */
export const NAMESPACES = ["books", "articles", "papers"] as const;
export type Namespace = (typeof NAMESPACES)[number];
