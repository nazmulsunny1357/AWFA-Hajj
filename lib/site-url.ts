export function getSiteUrl(path: string): string {
  const siteUrl = process.env.SITE_URL;

  if (!siteUrl) {
    throw new Error("SITE_URL is required to generate absolute URLs.");
  }

  return new URL(path, siteUrl).toString();
}
