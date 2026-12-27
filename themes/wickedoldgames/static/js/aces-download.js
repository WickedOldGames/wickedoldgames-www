/**
 * Points the download page at the newest release of Aces, so that the site need not be built again for each. The page
 * is built with links to a release that exists, which stand if GitHub does not answer.
 *
 * Aces shares its repository with Quetoo, whose release is the "latest", so its own are found by their tags, aces-v*.
 */
(async () => {
  const res = await fetch('https://api.github.com/repos/jdolan/quetoo/releases?per_page=100');
  if (!res.ok) return;
  const parts = tag => tag.slice('aces-v'.length).split('.').map(Number);
  const newest = (await res.json())
    .filter(r => /^aces-v\d+(\.\d+)*$/.test(r.tag_name) && !r.draft && !r.prerelease)
    .sort((a, b) => {
      const [x, y] = [parts(a.tag_name), parts(b.tag_name)];
      const i = x.findIndex((n, j) => n !== (y[j] ?? 0));
      return i < 0 ? 0 : (y[i] ?? 0) - x[i];
    })[0];
  if (!newest) return;
  document.getElementById('aces-version').textContent = newest.tag_name.slice('aces-v'.length);
  for (const link of document.querySelectorAll('a[data-file]')) {
    const asset = newest.assets.find(a => a.name === link.dataset.file);
    if (asset) link.href = asset.browser_download_url;
  }
})().catch(() => {});
