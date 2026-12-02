"""Rebuild the descriptors from the original, unchanged release files."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess

import libtorrent as lt

ROOT = Path(__file__).resolve().parent
PIECE_LENGTH = 1024 * 1024


def probe(file):
    probe_result = subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height,codec_name', '-of', 'json', str(file),
    ], text=True)
    stream = json.loads(probe_result)['streams'][0]
    width, height = stream['width'], stream['height']
    if width >= 1920 or height >= 1080:
        return '1080p', stream['codec_name']
    if width >= 1280 or height >= 720:
        return '720p', stream['codec_name']
    raise ValueError(f'Unexpected video dimensions {width}x{height} in {file}')


def build(media_directory):
    titles = json.loads((ROOT / 'titles.json').read_text(encoding='utf-8'))
    releases = [release for title in titles for release in title['releases']]
    output = ROOT / 'torrents'
    output.mkdir(exist_ok=True)
    assets = {}
    for release in releases:
        source = media_directory / release['filename']
        resolution, codec = probe(source)
        size = source.stat().st_size
        files = lt.file_storage()
        files.add_file(source.name, size)
        torrent = lt.create_torrent(files, PIECE_LENGTH, lt.create_torrent.v1_only)
        torrent.add_url_seed(release['webSeed'])
        torrent.set_creator('WAYW Demo Catalog')
        torrent.set_comment(f"{release['name']} | {release['license']} | {release['source']}")
        lt.set_piece_hashes(torrent, str(media_directory))
        metainfo = torrent.generate()
        metainfo.pop(b'creation date', None)
        data = lt.bencode(metainfo)
        info = lt.torrent_info(data)
        (output / (release['key'] + '.torrent')).write_bytes(data)
        assets[release['key']] = {
            'length': size,
            'resolution': resolution,
            'codec': codec,
            'infoHash': str(info.info_hash()),
            'sha256': hashlib.sha256(data).hexdigest(),
            'webSeed': release['webSeed'],
        }
        print(f"{release['key']}: {size} bytes, {resolution}, {info.info_hash()}")
    (ROOT / 'assets.json').write_text(json.dumps(assets, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('media_directory', type=Path)
    build(parser.parse_args().media_directory.resolve())
