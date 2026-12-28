const BASE = "http://loja";

export function safeReturnPath(value: unknown): string {
  if (typeof value !== "string" || !URL.canParse(value, BASE)) return "/conta";
  const { origin, pathname, search } = new URL(value, BASE);
  return origin === BASE && value.startsWith("/") && !pathname.startsWith("//") ? pathname + search : "/conta";
}
