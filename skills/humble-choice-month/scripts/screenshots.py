"""Fit static gameplay screenshots using ImageMagick 7, keeping the source format."""
import subprocess

MAX_WIDTH, MAX_HEIGHT = 1200, 800
JPEG_QUALITY = 60
BYTE_LIMIT = 300_000


def magick(data, fmt, *args):
    # Explicit coders and pipes keep filenames and untrusted metadata out of commands.
    if fmt not in {'jpg', 'png', 'gif', 'avif', 'webp'}:
        raise ValueError('Unsupported screenshot format')
    try:
        result = subprocess.run(
            ['magick', '-limit', 'area', '32MP', '-limit', 'list-length', '2',
             f'{fmt}:-', *args], input=data, capture_output=True, timeout=60, check=True)
    except FileNotFoundError as exc:
        raise ValueError('Screenshot preparation requires ImageMagick 7 (magick)') from exc
    except subprocess.CalledProcessError as exc:
        raise ValueError(exc.stderr.decode(errors='replace').strip() or 'Image conversion failed') from exc
    except subprocess.TimeoutExpired as exc:
        raise ValueError('Image conversion timed out') from exc
    return result.stdout


def fits(data, fmt):
    info = magick(data, fmt, '-auto-orient', '-format', '%w %h %Q', 'info:')
    width, height, quality = map(int, info.split())
    if width > MAX_WIDTH or height > MAX_HEIGHT:
        return False
    return quality == JPEG_QUALITY if fmt == 'jpg' else len(data) < BYTE_LIMIT


def optimize(data, fmt):
    if fits(data, fmt):
        return data
    geometry = f'{MAX_WIDTH}x{MAX_HEIGHT}>'
    args = ['-auto-orient', '-resize', geometry, '-strip']
    if fmt == 'jpg':
        return magick(data, fmt, *args, '-quality', str(JPEG_QUALITY), 'jpg:-')

    # Try full resolution first. Start each attempt from the source to avoid
    # cumulative compression damage. PNG and GIF use palette reduction first.
    if fmt in ('png', 'gif'):
        settings = [[], ['-colors', '256'], ['-colors', '128']]
    else:
        settings = [['-quality', q] for q in ('85', '70', '55', '40')]
    for options in settings:
        output = magick(data, fmt, *args, *options, f'{fmt}:-')
        if len(output) < BYTE_LIMIT:
            return output
    for scale in (90, 80, 70, 60, 50, 40, 30, 20, 10):
        output = magick(data, fmt, *args, '-resize', f'{scale}%', *settings[-1], f'{fmt}:-')
        if len(output) < BYTE_LIMIT:
            return output
    raise ValueError(f'Could not reduce {fmt} screenshot below {BYTE_LIMIT} bytes')
