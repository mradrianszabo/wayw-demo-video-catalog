import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const [, , address, outputPath] = process.argv;
if (!address || !outputPath) {
  throw new Error('Usage: node build-catalog.mjs <public-https-directory> <new-output-directory>');
}
const base = new URL(address.endsWith('/') ? address : address + '/');
if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash) {
  throw new Error('Use a public HTTPS directory URL without credentials, query, or fragment.');
}

const dataUrl = name => new URL(name, import.meta.url);
const titles = JSON.parse(await readFile(dataUrl('titles.json'), 'utf8'));
const assets = JSON.parse(await readFile(dataUrl('assets.json'), 'utf8'));
const output = resolve(outputPath);
const catalogId = 'torrent.wayw-demo-video';
const schema = 'wayw.torrent-catalog.wayw-demo-video';
const revision = 2;
const metadata = {
  version: 1,
  contentTypes: { primary: ['movie'], secondary: [] },
  languages: { primary: ['en'], secondary: [] },
  accessModes: ['torrent-file'],
  capabilities: [],
  requirements: [],
  guidance: {
    language: 'hu',
    links: [{ id: 'credits', label: 'Szerzők és licencek', url: new URL('credits.txt', base).href }],
  },
};
const rows = [{
  type: 'catalog-metadata',
  schema,
  schemaVersion: 1,
  revision,
  catalog: { id: catalogId },
  catalogMetadata: metadata,
}];
const credits = ['WAYW Video Demo', 'The videos remain subject to the licenses listed below.', ''];
const torrents = [];

for (const title of titles) {
  const workId = 'work:' + title.key;
  rows.push({
    type: 'work',
    id: workId,
    sourceWorkKey: title.key,
    title: title.name,
    mediaType: title.mediaType,
    ...(title.aliases ? { titleVariants: title.aliases } : {}),
  });
  credits.push(title.name, 'Credit: ' + title.credit);
  if (title.tmdbId) {
    credits.push('TMDB: https://www.themoviedb.org/movie/' + title.tmdbId);
  }
  for (const release of title.releases) {
    const asset = assets[release.key];
    if (!asset || asset.webSeed !== release.webSeed) {
      throw new Error('Missing or mismatched torrent metadata for ' + release.key);
    }
    const episode = release.episode;
    const coordinates = episode === undefined ? {} : { seasonNumber: 1, episodeNumber: episode };
    const type = episode === undefined ? 'MOVIE' : 'EPISODE';
    const entryId = 'entry:' + release.key;
    const torrentName = release.key + '.torrent';
    const torrentBytes = await readFile(dataUrl('torrents/' + torrentName));
    if (createHash('sha256').update(torrentBytes).digest('hex') !== asset.sha256) {
      throw new Error('Torrent hash mismatch for ' + torrentName);
    }
    const position = episode === undefined ? '' : ' S01E' + String(episode).padStart(2, '0');
    rows.push({
      type: 'entry', id: entryId, workId, entryType: type, locator: coordinates, label: release.name,
    }, {
      type: 'release',
      id: 'release:' + release.key,
      // Required by the generic public-torrent consumer's legacy wire format.
      nyaaId: String(release.id),
      workId,
      title: { raw: title.name + position + ' ' + asset.resolution, parsed: release.name },
      mediaType: title.mediaType,
      source: { domain: title.domain },
      releaseType: type,
      ...coordinates,
      access: {
        viewUrl: release.source,
        torrentFileUrl: new URL('torrents/' + torrentName, base).href,
        credentialRequired: false,
      },
      topology: { entryLinks: [{ entryId, primary: true }], components: [] },
      reportedSize: String(asset.length),
      resolution: asset.resolution,
      codec: asset.codec,
      primaryFileFormat: release.filename.split('.').at(-1),
    });
    torrents.push({ name: torrentName, bytes: torrentBytes });
    credits.push(
      release.name + ' (' + release.language + ')',
      'Source: ' + release.source,
      'Original file: ' + release.webSeed,
      'License: ' + release.license,
      ...(release.licenseNote ? [release.licenseNote] : []),
      'The original video and credits are unchanged.',
      '',
    );
  }
}

const snapshot = gzipSync(rows.map(row => JSON.stringify(row) + '\n').join(''));
const manifest = {
  schema: schema + '.distribution',
  schemaVersion: 1,
  catalogId,
  currentRevision: revision,
  catalogMetadata: metadata,
  presentation: {
    displayName: 'WAYW – Demófilmek',
    description: 'Három nyílt licencű rövidfilm. A szerzői kreditek és a források a katalógus hivatkozásai között találhatók.',
  },
  producerCadence: { mode: 'interval', intervalMs: 86400000 },
  snapshot: {
    revision,
    filename: 'snapshot-r' + revision + '.jsonl.gz',
    compressedBytes: snapshot.length,
    sha256: createHash('sha256').update(snapshot).digest('hex'),
  },
  diffs: [],
};

await mkdir(output);
await mkdir(resolve(output, 'torrents'));
await Promise.all(torrents.map(({ name, bytes }) =>
  writeFile(resolve(output, 'torrents', name), bytes),
));
const historicalCredits = await readFile(dataUrl('credits-r1.txt'), 'utf8');
credits.push('--- Previous catalog revision (r1) ---', '', historicalCredits.trimEnd(), '');
await writeFile(resolve(output, 'credits.txt'), credits.join('\n'), 'utf8');
await writeFile(resolve(output, manifest.snapshot.filename), snapshot);
await writeFile(resolve(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(new URL('manifest.json', base).href);
