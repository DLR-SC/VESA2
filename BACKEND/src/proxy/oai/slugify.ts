// Author and keyword ids must slug the same everywhere, the graph dedups on them
export const slugify = (text: string) =>
  text.toLowerCase().trim().replace(/[^a-z0-9]/g, "_").substring(0, 254);
