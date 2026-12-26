"""Build drafts and check records against the project's v1 TypeScript-style schema."""
import argparse
import json
import math
import os
import re
import tempfile
from html import unescape
from datetime import date
from pathlib import Path
from screenshots import fits
from urllib.parse import urlparse, parse_qs, unquote

MONTH = r'[0-9]{4}-(?:0[1-9]|1[012])'


def schema(root):
    """Read just the interface syntax used in SCHEMA.md. Reject unfamiliar syntax."""
    types = {}
    for block in re.findall(r'```typescript\s+(.*?)```', (root / 'SCHEMA.md').read_text(encoding='utf8'), re.S):
        stack = []
        for raw in block.splitlines():
            line = raw.partition('//')[0].strip()
            if not line:
                continue
            if line.startswith('interface ') and line.endswith('{'):
                fields = types[line.split()[1]] = {}
                stack.append(fields)
            elif line in ('}', '};'):
                stack.pop()
            else:
                key, sep, value = line.rstrip(';').partition(':')
                if not sep or not stack:
                    raise ValueError(f'Unsupported schema line {raw}')
                value = value.strip()
                if value == '{':
                    nested = stack[-1][key] = {}
                    stack.append(nested)
                else:
                    stack[-1][key] = value
        if stack:
            raise ValueError('Unclosed interface')
    if 'MonthlyBundle' not in types or 'Game' not in types:
        raise ValueError('Expected the Humble Choice v1 interfaces in SCHEMA.md')
    return types


def blank(types, spec):
    if isinstance(spec, dict):
        return {k: blank(types, v) for k, v in spec.items() if not k.endswith('?')}
    if 'null' in spec:
        return None
    if spec.endswith('[]'):
        return []
    return blank(types, types[spec]) if spec in types else None


def validate(types, spec, value, path):
    if isinstance(spec, dict):
        if not isinstance(value, dict):
            raise ValueError(f'{path} must be an object')
        extra = value.keys() - {key.rstrip('?') for key in spec}
        if extra:
            raise ValueError(f'{path} unexpected fields {extra}')
        for name, child in spec.items():
            key = name.rstrip('?')
            if key not in value:
                if name.endswith('?'):
                    continue
                raise ValueError(f'{path}.{key} missing')
            validate(types, child, value[key], f'{path}.{key}')
        return
    if value is None and 'null' in spec.split(' | '):
        return
    kind = spec.split(' | ')[0]
    if kind in types:
        validate(types, types[kind], value, path)
    elif kind.endswith('[]') and isinstance(value, list):
        for i, item in enumerate(value):
            validate(types, kind[:-2], item, f'{path}[{i}]')
    elif kind == 'number' and type(value) in (int, float) and math.isfinite(value):
        if value < 0 or (path.endswith(('score', 'percent')) and value > 100):
            raise ValueError(f'{path} out of range')
        if path.endswith(('count', '_id', '_year', '_days')) and type(value) is not int:
            raise ValueError(f'{path} must be an integer')
    elif kind == 'string' and isinstance(value, str) and value.strip() and value.strip().upper() != 'N/A':
        if path.endswith(('_url', 'source', '.lineup', '.steam_metadata')) and not path.endswith('similar_games_source'):
            if urlparse(value).scheme not in ('http', 'https') or not urlparse(value).hostname:
                raise ValueError(f'{path} invalid URL {value}')
    elif kind != 'boolean' or type(value) is not bool:
        raise ValueError(f'{path} expected {spec}, got {value!r}')


def check(ok, message):
    if not ok:
        raise ValueError(message)


def local(base, relative, directory=False):
    parts = relative.split('/')
    check(not any(p in ('', '.', '..') or '\\' in p for p in parts), relative)
    target = base.joinpath(*parts)
    check(target.resolve().is_relative_to(base.resolve()), f'Outside archive: {relative}')
    check(target.is_dir() if directory else target.is_file() and target.stat().st_size,
          f'Missing or empty: {relative}')
    return target


def image_type(data):
    if data.startswith(b'\xff\xd8\xff'):
        return 'jpg'
    if data.startswith(b'\x89PNG\r\n\x1a\n'):
        return 'png'
    if data.startswith(b'RIFF') and data[8:12] == b'WEBP':
        return 'webp'
    if data.startswith(b'GIF8'):
        return 'gif'
    if data[4:12] in (b'ftypavif', b'ftypavis'):
        return 'avif'
    return None


def verify(base, types, month, check_screenshots=False):
    check(re.fullmatch(MONTH, month), 'Expected YYYY-MM')
    path = f'{month}/{month}.json'
    bundle = json.loads(local(base, path).read_text(encoding='utf8'))
    validate(types, 'MonthlyBundle', bundle, month)
    check(bundle['schema_version'] == '1.0' and bundle['month'] == month, 'Wrong month or version')
    check(date.fromisoformat(bundle['retrieved_on']).isoformat() == bundle['retrieved_on'], 'Bad date')
    check(bundle['game_count'] == len(bundle['games']) > 0, 'Check game_count and lineup')
    keys, dirs, files = set(), set(), set()
    for g in bundle['games']:
        name, app, media = g['name'], g['steam_app_id'], g['media']
        key = app or name.casefold()
        check(key not in keys and app != 0, f'{name} duplicate game or invalid ID')
        keys.add(key)
        if app:
            listing = g['redemption']['steam_listing_url']
            check(listing and re.search(fr'/app/{app}(/|$)', urlparse(listing).path), f'{name} Steam listing mismatch')
            api = g['sources']['steam_metadata']
            if api:
                check(parse_qs(urlparse(api).query).get('appids') == [str(app)], f'{name} metadata ID mismatch')
        check(set(g['operating_systems']) <= {'windows', 'mac', 'linux'}, f'{name} invalid OS')
        check(g['compatibility']['steam_deck']['rating'] in (None, 'Verified','Playable','Unsupported','Unknown'), f'{name} Steam Deck')
        reviews = g['ratings']['steam']
        for record in (reviews, reviews['recent'], g['ratings']['metacritic'], g['ratings']['opencritic']):
            if record.get('score') is not None or record.get('positive_percent') is not None:
                check(record['source'], f'{name} missing review source')
        if reviews['bundle_release_positive_percent'] is not None:
            check(reviews['bundle_release_source'], f'{name} missing historical rating source')
        if g['description']['short']:
            check(g['description']['source'] and g['description']['source_storefront'], f'{name} missing description source')
        p = g['playtime']
        if p['steam_median_minutes'] is not None and p['steam_median_hours'] is not None:
            check(abs(p['steam_median_hours'] - p['steam_median_minutes']/60) < .00501, f'{name} Steam median')
        folder = media['directory']
        check(folder.startswith(month + '/') and folder.count('/') == 1 and folder.casefold() not in dirs, f'{name} bad media directory {folder}')
        local(base, folder, True)
        dirs.add(folder.casefold())
        page = media['local_media_page']
        shots = [im for im in media['images'] if im['type'] == 'gameplay_screenshot']
        check(not media['slideshow_fallback'] or (page and shots), f'{name} incomplete fallback')
        store = g['redemption']['storefront']
        check(not media['storefront_media_verified'] or any(i['source_storefront'] == store for i in media['images']), f'{name} missing verified images')
        for im in media['images']:
            rel = im['path']
            check(rel.startswith(folder + '/') and rel.casefold() not in files, f'{name} misfiled or duplicate {rel}')
            files.add(rel.casefold())
            with local(base, rel).open('rb') as stream:
                fmt = image_type(stream.read(16))
                check(fmt, f'{name} invalid image {rel}')
                if check_screenshots and im['type'] == 'gameplay_screenshot':
                    stream.seek(0)
                    check(fits(stream.read(), fmt), f'{rel} exceeds screenshot limits or has incorrect JPEG quality')
            if im['source_storefront'] and im['source_storefront'] != store:
                check(im.get('note'), f'{name} explain alternate media source')
        if page:
            check(page.startswith(folder + '/'), f'{name} wrong page path')
            html = local(base, page).read_text(encoding='utf8')
            if media['slideshow_fallback']:
                markup = unescape(unquote(html))
                check(any(Path(shot['path']).name in markup for shot in shots), f'{name} slideshow has no matching screenshots')
            video = media['youtube_trailer']
            if video:
                check(all(video['video_id'] in v for v in (video['watch_url'], video['embed_url'], html)), f'{name} trailer mismatch')
        if not shots or not page:
            print(f'Review {name} for missing screenshots or local page')
    print(f"{month} checked {len(keys)} games and {len(files)} image files")
    return path


def index_month(root, path):
    index = root / 'index.json'
    entries = json.loads(index.read_text(encoding='utf8'))
    check(isinstance(entries, list) and all(isinstance(s, str) for s in entries), 'Expected index array')
    for entry in entries:
        check(re.fullmatch(fr'({MONTH})/\1\.json', entry), f'Bad entry {entry}')
        local(root, entry)
    updated = sorted(set(entries + [path]))
    if entries == updated:
        return
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf8', dir=root, delete=False) as f:
        json.dump(updated, f, indent=2, ensure_ascii=False)
        f.write('\n')
    os.chmod(f.name, index.stat().st_mode & 0o777)
    os.replace(f.name, index)
    print('Updated index.json')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('month')
    parser.add_argument('--root', type=Path, default=Path.cwd())
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--stage', type=Path, help='Validate a draft under this directory')
    mode.add_argument('--index', action='store_true', help='Add a validated project month to the viewer')
    args = parser.parse_args()
    try:
        rel = verify(args.stage or args.root, schema(args.root), args.month, check_screenshots=bool(args.stage or args.index))
        if args.index:
            index_month(args.root, rel)
    except (OSError, ValueError, KeyError) as exc:
        parser.error(str(exc))
