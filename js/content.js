/* Read-only public content. Never write personal data here. */
window.SpokenContent = (() => {
  const embedded = window.X_SPOKEN_EMBEDDED || null;
  const cache = new Map();
  async function get(path) {
    if (embedded && Object.hasOwn(embedded, path)) return structuredClone(embedded[path]);
    const response = await fetch(path);
    if (!response.ok) throw new Error("Cannot load " + path);
    return response.json();
  }
  async function catalog() { return get("content/catalog.json"); }
  async function topic(entry) {
    if (!cache.has(entry.id)) cache.set(entry.id, await get(entry.file));
    return cache.get(entry.id);
  }
  async function expressions() { return get("content/expressions.json"); }
  return {catalog, topic, expressions};
})();
