/**
 * Where to send the user after login/KYC when they arrived from somewhere
 * that needs them back, e.g. Claude's "Connect" consent page. Only same-site
 * /oauth/ paths are accepted, so this can't become an open redirect.
 */
const KEY = "squalto:auth:return-to";

const isAllowed = (path: string) => path.startsWith("/oauth/") && !path.startsWith("//");

export function rememberReturnTo(path: string) {
  if (!isAllowed(path)) return;
  try {
    sessionStorage.setItem(KEY, path);
  } catch {
    // Storage unavailable (private mode): the user lands on the dashboard instead.
  }
}

/** Reads and clears the saved path. */
export function takeReturnTo(): string | null {
  try {
    const path = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return path && isAllowed(path) ? path : null;
  } catch {
    return null;
  }
}
