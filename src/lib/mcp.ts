/**
 * Address of Squalto's MCP endpoint (Claude connector). The backend serves it
 * at /mcp on the API host, so it is derived from NEXT_PUBLIC_API_URL unless
 * NEXT_PUBLIC_MCP_URL overrides it (e.g. a dedicated mcp.* domain later).
 */
const deriveFromApi = (): string | null => {
  const api = process.env.NEXT_PUBLIC_API_URL;
  if (!api) return null;
  try {
    return new URL("/mcp", api).toString();
  } catch {
    return null;
  }
};

export const MCP_URL = process.env.NEXT_PUBLIC_MCP_URL?.trim() || deriveFromApi();

/** `claude mcp add` command for Claude Code, authenticated with an API key. */
export const claudeCodeCommand = (sid: string, secret: string): string | null => {
  if (!MCP_URL) return null;
  const basic = btoa(`${sid}:${secret}`);
  return `claude mcp add --transport http squalto ${MCP_URL} \\\n  --header "Authorization: Basic ${basic}"`;
};
