const INTERNAL_PATH_BASE = "https://sso.invalid";

function hasAsciiControlCharacter(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

function resolvesToInternalPath(path: string): boolean {
  try {
    const resolved = new URL(path, INTERNAL_PATH_BASE);
    if (resolved.origin !== INTERNAL_PATH_BASE) return false;
    if (resolved.username || resolved.password) return false;
    if (!resolved.pathname.startsWith("/") || resolved.pathname.startsWith("//")) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Same-origin relative path only. Rejects protocol-relative (`//evil`),
 * backslashes, ASCII control characters, schemes in the **pathname**, and
 * values that do not stay on a fixed origin after URL resolution — blocks
 * open redirects via `?next=`. Absolute URLs may appear in the query (e.g.
 * SSO bridge `return=`) and are validated by the destination page.
 */
export function isSafeInternalPath(
  path: string | null | undefined,
): path is string {
  if (!path) return false;
  if (!path.startsWith("/")) return false;
  if (path.startsWith("//")) return false;
  if (path.includes("\\")) return false;
  if (hasAsciiControlCharacter(path)) return false;
  const pathname = path.split(/[?#]/, 2)[0] ?? "";
  if (pathname.includes("://")) return false;
  // e.g. `/javascript:…` style path segments
  if (/^\/[a-zA-Z][a-zA-Z0-9+.-]*:/.test(pathname)) return false;
  return resolvesToInternalPath(path);
}

/** Returns a safe internal path or `fallback` (default `/`). */
export function safeInternalPath(
  path: string | null | undefined,
  fallback = "/",
): string {
  return isSafeInternalPath(path) ? path : fallback;
}
