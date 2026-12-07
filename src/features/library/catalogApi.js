export function createCatalogApi({
  url = './data/catalog.json',
  failOnce = false,
  delay = 450,
  fetcher = globalThis.fetch,
} = {}) {
  let shouldFail = failOnce;

  return {
    async list(signal) {
      await new Promise(resolve => setTimeout(resolve, delay));
      signal?.throwIfAborted();

      if (shouldFail) {
        shouldFail = false;
        throw new Error('Demo service unavailable (HTTP 503).');
      }

      const response = await fetcher(url, { signal });
      if (!response.ok) throw new Error(`Catalog unavailable (HTTP ${response.status}).`);
      const items = await response.json();
      const valid = Array.isArray(items) && items.every(item =>
        item && ['id', 'name', 'description', 'category', 'difficulty'].every(
          key => typeof item[key] === 'string' && item[key].trim(),
        ) && Number.isFinite(item.minutes) && item.minutes > 0,
      );
      if (!valid || new Set(items.map(item => item.id)).size !== items.length) {
        throw new Error('Invalid catalog response.');
      }
      return items;
    },
  };
}
