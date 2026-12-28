export const OFFICIAL_STORE = "https://umapenca.com/altgeekstore/";

export function isOfficialStoreUrl(value: string): boolean {
  return URL.canParse(value) && new URL(value).href.startsWith(OFFICIAL_STORE);
}
