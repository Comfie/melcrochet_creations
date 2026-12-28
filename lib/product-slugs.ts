// Keep admin records and existing inbound links intact.
export const renamed = new Map([
  ["scrunchie-2", "ruffled-crochet-scrunchie"],
  ["kids-party-dress-2", "pearl-kids-party-dress"],
]);
export function storedSlug(slug: string) {
  return [...renamed].find(([, current]) => slug === current)?.[0] ?? slug;
}
