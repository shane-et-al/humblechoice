"""Optimize staged screenshots and create missing local media pages."""
import argparse
import html
import json
import re
import tempfile
from pathlib import Path
from urllib.parse import quote
from bundle import local, check, image_type, MONTH
from screenshots import optimize


def page(game):
    media = game['media']
    title = html.escape(game['name'])
    video = media['youtube_trailer']
    content = f"""<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<style>body{{background:#101117;color:#eee;font:16px system-ui;margin:16px auto;max-width:1000px}}
img,iframe{{width:100%;border:0;aspect-ratio:16/9;object-fit:contain}} a{{color:#ff9b8d}}
section{{display:flex;overflow:auto;scroll-snap-type:x mandatory}}img{{flex:none;scroll-snap-align:start}}</style>
<body>"""
    if video:
        key = video['video_id']
        check(re.fullmatch(r'[a-zA-Z0-9_-]{11}', key), f'Bad video ID for {title}')
        content += f'<iframe src="https://www.youtube-nocookie.com/embed/{key}" title="{title} trailer" allowfullscreen></iframe><p><a href="https://www.youtube.com/watch?v={key}">Watch on YouTube</a></p>'
    shots = [i['path'] for i in media['images'] if i['type'] == 'gameplay_screenshot']
    if not video and not shots:
        return None
    if shots and (not video or media['slideshow_fallback']):
        media['slideshow_fallback'] = True
        content += '<section tabindex="0" aria-label="Screenshots">'
        links = []
        for i, path in enumerate(shots, 1):
            src = quote(Path(path).relative_to(media['directory']).as_posix())
            content += f'<img id="s{i}" src="{src}" alt="{title} screenshot {i}">'
            links.append(f'<a href="#s{i}">{i}</a>')
        content += '</section><p>Screenshot ' + ' · '.join(links) + '</p>'
    return content + '</body></html>\n'


def prepare_screenshots(stage, media):
    # Additional screenshots may have been sourced manually after collection.
    for item in media['images']:
        if item['type'] != 'gameplay_screenshot':
            continue
        rel = item['path']
        check(rel.startswith(media['directory'] + '/'), f'Misfiled screenshot {rel}')
        path = local(stage, rel)
        original = path.read_bytes()
        try:
            output = optimize(original, image_type(original))
        except ValueError as exc:
            raise ValueError(f'{rel}: {exc}') from exc
        if output != original:
            with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
                tmp.write(output)
            replacement = Path(tmp.name)
            replacement.chmod(path.stat().st_mode & 0o777)
            replacement.replace(path)


def generate(stage, month):
    check(re.fullmatch(MONTH, month), 'Expected YYYY-MM')
    target = local(stage, f'{month}/{month}.json')
    bundle = json.loads(target.read_text(encoding='utf8'))
    for game in bundle['games']:
        media = game['media']
        check(media['directory'].startswith(month + '/'), 'Wrong media month')
        directory = local(stage, media['directory'], True)
        prepare_screenshots(stage, media)
        if media['local_media_page']:
            continue
        content = page(game)
        if content:
            with (directory / 'trailer.html').open('x', encoding='utf8') as output:
                output.write(content)
            media['local_media_page'] = media['directory'] + '/trailer.html'
    target.write_text(json.dumps(bundle, ensure_ascii=False, indent=2)+'\n', encoding='utf8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('month')
    parser.add_argument('--stage', type=Path, required=True)
    args = parser.parse_args()
    generate(args.stage, args.month)
