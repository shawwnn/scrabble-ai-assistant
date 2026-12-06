const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function isLocalOrigin(origin: string): boolean {
  try {
    return LOCAL_HOSTS.has(new URL(origin).hostname);
  } catch {
    return false;
  }
}

/**
 * Supabase only accepts redirect URLs that are in its configured allow list.
 * Keep the production callback stable across Vercel preview URLs, while still
 * allowing local development to return to the current origin.
 */
export function resolveAuthRedirectUrl(
  configuredRedirectUrl: string | undefined,
  currentOrigin: string,
): string {
  const configured = configuredRedirectUrl?.trim();
  if (!configured) return currentOrigin;

  try {
    const url = new URL(configured);
    const isLocalHttp =
      url.protocol === "http:" && LOCAL_HOSTS.has(url.hostname);
    if (url.protocol !== "https:" && !isLocalHttp) return currentOrigin;
    return url.origin;
  } catch {
    return currentOrigin;
  }
}

export function readOAuthCallbackError(location: {
  search: string;
  hash: string;
}): string | null {
  const search = new URLSearchParams(location.search);
  const hash = new URLSearchParams(location.hash.replace(/^#/, ""));
  const error = search.get("error") ?? hash.get("error");
  const description =
    search.get("error_description") ?? hash.get("error_description");

  if (!error && !description) return null;
  return description || error;
}
