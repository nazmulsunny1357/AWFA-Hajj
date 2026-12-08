export function getSiteUrl(path: string): string {
  return new URL(
    path,
    process.env.SITE_URL ?? "http://localhost:3000",
  ).toString();
}
