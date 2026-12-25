const BASE = "http://loja";

export function safeReturnPath(value: unknown): string {
  if (typeof value !== "string" || !URL.canParse(value, BASE)) return "/conta";
  const url = new URL(value, BASE);
  return url.origin === BASE && value.startsWith("/") ? url.pathname + url.search : "/conta";
}
