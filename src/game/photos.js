const fileOrder = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });

export function groupPhotosByMonth(files) {
  const byMonth = new Map();

  for (const [path, url] of Object.entries(files)) {
    const match = path.match(/\/months\/(0[1-9]|1[0-2])\/([^/]+\.(?:avif|gif|jpe?g|png|webp))$/i);
    if (!match) continue;
    const month = Number(match[1]);
    const photos = byMonth.get(month) ?? [];
    photos.push({ url, name: match[2] });
    byMonth.set(month, photos);
  }

  for (const photos of byMonth.values()) {
    photos.sort((first, second) => fileOrder.compare(first.name, second.name));
  }
  return byMonth;
}
