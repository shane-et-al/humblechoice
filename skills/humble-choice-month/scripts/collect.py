"""Collect a new, unindexed draft from a researched Humble Choice lineup."""
import argparse
import html
import json
import re
import time
from datetime import date
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from bundle import MONTH, blank, check, image_type, schema
from screenshots import optimize


def get(url, image=False):
    parsed = urlparse(url)
    host = parsed.hostname or ''
    if image:
        check(host.endswith(('.steamstatic.com', '.steamusercontent.com')), 'Check image host manually')
    else:
        check(host in ('store.steampowered.com', 'steamspy.com'), 'Unexpected API host')
    check(parsed.scheme == 'https', 'Expected HTTPS')
    with urlopen(Request(url, headers={'User-Agent': 'HumbleChoiceArchive/1.0'}), timeout=20) as response:
        data = response.read(16 * 1024 * 1024 + 1)
    check(len(data) <= 16 * 1024 * 1024, 'Response too large')
    return data if image else json.loads(data)


def request(url, image=False):
    try:
        return get(url, image)
    except (OSError, ValueError) as exc:
        print(f'Could not collect {url} ({exc})')
        return None


def collect_images(media, data, base, alternate):
    items = [(key, key, data.get(key)) for key in ('header_image','capsule_image','capsule_imagev5')]
    items.extend((f'screenshot_{i:02}', 'gameplay_screenshot', shot.get('path_full'))
                 for i, shot in enumerate(data.get('screenshots', [])[:4], 1))
    for stem, kind, url in items:
        if not url:
            continue
        content = request(url, image=True)
        ext = image_type(content or b'')
        if not ext:
            print(f'Skipped unreadable image {url}')
            continue
        rel = f"{media['directory']}/{stem}.{ext}"
        if kind == 'gameplay_screenshot':
            try:
                content = optimize(content, ext)
            except ValueError as exc:
                raise ValueError(f'{rel}: {exc}') from exc
        (base / rel).write_bytes(content)
        item = dict(path=rel, source_url=url, type=kind, source_storefront='Steam')
        if alternate:
            item['note'] = 'Alternate Steam imagery for the same game.'
        media['images'].append(item)
    media['storefront_media_verified'] = bool(media['images']) and not alternate


def store_data(game, data, base, fallback):
    store = game['redemption']
    listing = store['steam_listing_url']
    alternate = store['storefront'] != 'Steam'
    game['credits'].update(developers=data.get('developers') or [], publishers=data.get('publishers') or [])
    game['operating_systems'] = [k for k,v in data.get('platforms', {}).items() if v and k in ('windows','mac','linux')]
    game['genres'] = [x['description'] for x in data.get('genres', [])]
    game['compatibility'].update(controller_support=data.get('controller_support'),
                                 features=[x['description'] for x in data.get('categories', [])])
    released = data.get('release_date', {})
    when = released.get('date') or ''
    match = re.fullmatch(r'[A-Za-z]+ \d{1,2}, (\d{4})', when)
    if match and not released.get('coming_soon'):
        game['release'].update(pc_release_date=when, publication_year=int(match[1]))
    if 'Early Access' in game['genres']:
        game['release']['early_access'] = True
    pricing = data.get('price_overview') or {}
    if not alternate and pricing.get('currency') == 'USD':
        for field, key in [('regular_base_game_price','initial'), ('current_base_game_price','final')]:
            if type(pricing.get(key)) is int:
                game['pricing'][field] = pricing[key] / 100
                game['pricing']['source'] = listing
    if not alternate and data.get('short_description'):
        game['description'].update(short=html.unescape(data['short_description']), source=listing, source_storefront='Steam')
    critic = data.get('metacritic') or {}
    if critic.get('score') and critic.get('url'):
        game['ratings']['metacritic'].update(score=critic['score'], source=critic['url'], platform='PC', retrieved_via='Steam metadata')
    media = game['media']
    for movie in data.get('movies', []):
        stream = movie.get('hls_h264') or movie.get('hls_av1')
        if stream and movie.get('name') and movie.get('thumbnail'):
            media['steam_trailers'].append(dict(title=movie['name'], thumbnail_url=movie['thumbnail'], stream_url=stream))
    if not alternate or fallback:
        collect_images(media, data, base, alternate)


def spy_data(game, spy, source):
    pos, neg = spy.get('positive'), spy.get('negative')
    if type(pos) is int and type(neg) is int and pos >= 0 and neg >= 0 and pos + neg:
        game['ratings']['steam'].update(positive_count=pos, negative_count=neg, review_count=pos+neg,
            positive_percent=round(100*pos/(pos+neg), 1), source=source, scope='All-time SteamSpy positive/negative review counts')
    minutes = spy.get('median_forever')
    if type(minutes) is int and minutes > 0:
        game['playtime'].update(steam_median_minutes=minutes, steam_median_hours=round(minutes / 60, 2),
            steam_median_source=source, steam_median_scope='Estimated all-time Steam playtime, including unfinished games')
    tags = spy.get('tags')
    if isinstance(tags, dict):
        game['steam_tags'] = list(tags)[:12]


def fetch_steam(game, base, fallback):
    app = game['steam_app_id']
    url = f'https://store.steampowered.com/api/appdetails?appids={app}&cc=us&l=en'
    response = request(url)
    result = response.get(str(app), {}) if isinstance(response, dict) else {}
    if result.get('success'):
        data = result['data']
        check(data.get('type') == 'game' and data.get('steam_appid') == app, f'Check app {app} and product type')
        print(f"  Compare Steam title {data['name']!r} with {game['name']!r}")
        game['sources']['steam_metadata'] = url
        store_data(game, data, base, fallback)
    else:
        print(f'  Missing Steam metadata for {app}')
    deck = f'https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID={app}'
    response = request(deck)
    report = response.get('results') if isinstance(response, dict) else None
    if isinstance(report, dict):
        rating = {0:'Unknown', 1:'Unsupported', 2:'Playable', 3:'Verified'}.get(report.get('resolved_category'))
        if rating:
            game['compatibility']['steam_deck'].update(rating=rating, source=deck)
    source = f'https://steamspy.com/api.php?request=appdetails&appid={app}'
    spy = request(source)
    if isinstance(spy, dict) and str(spy.get('appid')) == str(app):
        spy_data(game, spy, source)
    time.sleep(1.1)


def build(root, seed, stage):
    types = schema(root)
    month = seed['month']
    check(re.fullmatch(MONTH, month) and seed['games'], 'Expected YYYY-MM and verified games')
    bundle = blank(types, 'MonthlyBundle')
    bundle.update(schema_version='1.0', month=month, retrieved_on=date.today().isoformat(),
                  game_count=len(seed['games']), notes=seed.get('notes', []))
    folder = stage / month
    folder.mkdir(parents=True, exist_ok=False)
    for i, row in enumerate(seed['games'], 1):
        name, app, store = row['name'], row['steam_app_id'], row['storefront']
        check(app is None or type(app) is int and app > 0, 'Expected numeric Steam ID or null')
        print(f'{i}. {name}', flush=True)
        game = blank(types, 'Game')
        game.update(name=name, steam_app_id=app, edition=row.get('edition'), included_dlc=row.get('included_dlc', []))
        game['sources']['lineup'] = row.get('lineup') or seed['lineup']
        steam = f'https://store.steampowered.com/app/{app}/' if app else None
        listing = row.get('listing_url') or (steam if store == 'Steam' else None)
        check(listing, f'Missing redemption URL for {name}')
        game['redemption'].update(storefront=store, listing_url=listing, steam_listing_url=steam)
        game['pricing']['currency'] = 'USD'
        game['ratings']['steam']['recent']['window_days'] = 30
        safe = re.sub(r'[\\/:*?"<>|\x00-\x1f]', '-', name).strip(' .')[:100] or f'Game-{i}'
        if (folder / safe).exists():
            safe += f'-{i}'
        (folder / safe).mkdir()
        game['media'].update(directory=f'{month}/{safe}', slideshow_fallback=False, storefront_media_verified=False)
        if app:
            fetch_steam(game, stage, row.get('steam_media_fallback') is True)
        bundle['games'].append(game)
    target = folder / f'{month}.json'
    target.write_text(json.dumps(bundle, ensure_ascii=False, indent=2)+'\n', encoding='utf8')
    print(f'Draft {target}. Complete research and media review before indexing.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('seed', type=Path)
    parser.add_argument('--root', type=Path, default=Path.cwd())
    parser.add_argument('--stage', type=Path, required=True)
    args = parser.parse_args()
    build(args.root, json.loads(args.seed.read_text(encoding='utf8')), args.stage)
