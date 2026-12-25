'use strict';

const $ = id => document.getElementById(id);
const paths = {
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  prev: '<path d="m15 6-6 6 6 6"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  bookmark: '<path d="M6.5 3h11A1.5 1.5 0 0 1 19 4.5V21l-7-4.8L5 21V4.5A1.5 1.5 0 0 1 6.5 3z"/>',
  sort: '<path d="M6 20V4m-4 4 4-4 4 4m8-4v16m-4-4 4 4 4-4"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  game: '<path d="M7 5h10c2 0 3.6 2 4.1 5l1.1 6c.6 3.6-2.2 4.7-4.4 2.6L15 16H9l-2.8 2.6C4 20.7 1.2 19.6 1.8 16l1.1-6C3.4 7 5 5 7 5Z"/><path d="M5.5 10.5h4m-2-2v4m7.5-1.2h.1m2.4-2h.1"/>',
  stack: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  thumb: '<path d="M7 10V21H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3Zm0 0 4-5 1-3c3 0 3.7 1.7 3 4.5L14.5 9H19a2.4 2.4 0 0 1 2.3 2.9l-1.5 7A2.7 2.7 0 0 1 17 21h-6l-4-1"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.5 2.3"/>',
  tag: '<path d="M3 4a1 1 0 0 1 1-1h8l9 9a1.5 1.5 0 0 1 0 2l-7 7a1.5 1.5 0 0 1-2 0l-9-9Z"/><circle cx="8" cy="8" r="1"/>',
  arrow: '<path d="M6 18 18 6M7 6h11v11"/>',
  play: '<path fill="currentColor" stroke="none" d="M6 4a1 1 0 0 1 1.5-.86l13 8a1 1 0 0 1 0 1.72l-13 8A1 1 0 0 1 6 20Z"/>',
  zoom: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>'
};
function icon(key) {
  return `<svg class="icon i-${key}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key]}</svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => entities[c]);
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const unique = a => [...new Set(a.filter(Boolean))];
const hours = n => n == null ? '—' : n + 'h';
const percent = n => n == null ? '—' : n + '%';
const money = (n, currency = 'USD') => n == null ? '—' :
  n.toLocaleString('en-US', {style:'currency', currency});
const monthName = m => new Date(m + '-01T00:00:00').toLocaleDateString('en-US', {month:'long',year:'numeric'});
const osNames = {mac:'macOS', linux:'Linux', windows:'Windows'};
const fold = s => s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const storageKey = 'humble-choice:saved';
const games = [];
let openGameId = null;
let saved = new Set();
let savedOnly = false;
try { saved = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); } catch { /* Optional browser storage */ }

// Preserve the exact path components from the index and media records.
function local(path) {
  if (!path || path.startsWith('/') || path.split('/').includes('..')) throw new Error('Invalid local path');
  return path.split('/').map(encodeURIComponent).join('/');
}
function link(url, text, cls = '') {
  if (!url || !/^https?:\/\//i.test(url)) return esc(text);
  return `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)}${icon('arrow')}</a>`;
}
function warn(text) {
  $('notice').hidden = false;
  $('notice').textContent = text;
}
async function read(path) {
  const response = await fetch(local(path), { cache: 'no-cache' });
  if (!response.ok) throw new Error(path + ' — HTTP ' + response.status);
  return response.json();
}
function prepare(g, b, file) {
  const media = g.media;
  const cover = media.images.find(i => i.type === 'header_image') || media.images[0];
  const shots = media.images.filter(i => i.type === 'gameplay_screenshot');
  const key = b.month + '/' + (g.steam_app_id ?? media.directory);
  const searchText = fold([g.name, g.edition, ...g.credits.developers, ...g.credits.publishers,
    ...g.genres, ...g.steam_tags, ...g.included_dlc.map(d => d.name), ...g.compatibility.features,
    g.redemption.storefront, monthName(b.month)].join(' '));
  const date = Date.parse(g.release.pc_release_date);
  const released = Number.isFinite(date) ? date : null;
  const year = g.release.publication_year ?? (released == null ? null : new Date(released).getFullYear());
  return { ...g, released, year, key, file, month:b.month, retrieved:b.retrieved_on, cover, shots, searchText,
    story:g.playtime.howlongtobeat.main_story_hours, steam:g.ratings.steam.positive_percent,
    price:g.pricing.regular_base_game_price, deck:g.compatibility.steam_deck.rating };
}
function options(id, values, label = s => s) {
  for (const v of unique(values)) $(id).add(new Option(label(v), v));
}
async function load() {
  try {
    if (location.protocol === 'file:') throw new Error('Open this page through a local web server. From the project folder, run python3 -m http.server 8000 --bind 127.0.0.1 and visit http://127.0.0.1:8000/.');
    const files = await read('index.json');
    if (!Array.isArray(files)) throw new Error('Expected a list of paths in index.json.');
    const paths = unique(files);
    const bundles = await Promise.allSettled(paths.map(async file => {
      const b = await read(file);
      return b.games.map(g => prepare(g, b, file));
    }));
    const failures = [];
    bundles.forEach((entry, i) => {
      if (entry.status === 'fulfilled') games.push(...entry.value);
      else failures.push(paths[i]);
    });
    if (failures.length) warn('Could not load ' + failures.join(', ') + '. Check the files and reload.');
    games.forEach((g, i) => { g.id = i; });
    const months = unique(games.map(g => g.month)).sort().reverse();
    $('stats').innerHTML = `<span>${icon('game')}${count(games.length,'game')}</span><i></i><span>${icon('stack')}${count(months.length,'bundle')}</span>`;
    initFilters();
    options('deck', games.map(g => g.deck));
    options('os', games.flatMap(g => g.operating_systems), s => osNames[s] || s);
    $('tools').hidden = !games.length;
    render();
  } catch (err) {
    $('stats').textContent = 'Library unavailable';
    warn(err.message);
  } finally {
    $('library').setAttribute('aria-busy','false');
  }
}

const filterKeys = ['deck','os'];
const minimum = $('min-steam');
const years = dualRange('year-range');
// Main story stops in hours. The last one means no maximum.
const storyStops = [0, 5, 15, 30, Infinity];
const story = dualRange('story-range', {stops: storyStops, gap: 1});

function initFilters() {
  const dates = games.map(g => g.year).filter(Number.isInteger);
  years.configure(dates.length ? Math.min(...dates) : 0, dates.length ? Math.max(...dates) : 0);
  $('year-range').closest('.slider').hidden = !dates.length;
  story.configure(0, storyStops.length - 1);
  const genres = unique(games.flatMap(g => g.genres)).sort();
  $('genres').innerHTML = genres.map(genre =>
    `<label><input type="checkbox" value="${esc(genre)}"><span>${esc(genre)}</span></label>`
  ).join('');
}

function readFilters() {
  const genres = [...$('genres').querySelectorAll(':checked')].map(el => el.value);
  const matchAll = $('match-all').checked;
  const year = years.read();
  const duration = story.read();
  // The slider's lowest stop, one step below 30%, means no minimum.
  const threshold = minimum.value === minimum.min ? 0 : minimum.valueAsNumber;
  $('year-label').value = year.label;
  $('story-label').value = !duration.active ? 'Any length'
    : duration.high === Infinity ? duration.low + 'hr+' : duration.label + 'hr';
  $('story-from').setAttribute('aria-valuetext', duration.low + ' hours');
  $('story-to').setAttribute('aria-valuetext', duration.high === Infinity ? 'Any' : duration.high + ' hours');
  $('steam-range').style.setProperty('--end', percent(100 * (minimum.value - minimum.min) / (minimum.max - minimum.min)));
  $('steam-label').value = threshold ? percent(threshold) : 'Any';
  minimum.setAttribute('aria-valuetext', $('steam-label').value);
  const count = filterKeys.filter(k => $(k).value).length
    + Number(genres.length > 0) + Number(year.active) + Number(duration.active) + Number(threshold > 0);
  return {genres, matchAll, year, duration, threshold, count};
}

function matches(g, terms, filters) {
  return terms.every(term => g.searchText.includes(term))
    && (!savedOnly || saved.has(g.key))
    && (!filters.genres.length || filters.genres[filters.matchAll ? 'every' : 'some'](genre => g.genres.includes(genre)))
    && filters.year.includes(g.year)
    && (!filters.threshold || (g.steam != null && g.steam >= filters.threshold))
    && (!$('deck').value || g.deck === $('deck').value)
    && (!$('os').value || g.operating_systems.includes($('os').value))
    && filters.duration.includes(g.story);
}
function numeric(getValue, order = -1) {
  return (a,b) => {
    const x = getValue(a), y = getValue(b);
    if (x == null || y == null) return Number(x == null) - Number(y == null);
    return (x-y) * order;
  };
}
const sorts = {
  new: (a,b) => b.month.localeCompare(a.month),
  old: (a,b) => a.month.localeCompare(b.month),
  'release-new': numeric(g => g.released),
  'release-old': numeric(g => g.released, 1),
  title: (a,b) => a.name.localeCompare(b.name),
  steam: numeric(g => g.steam),
  meta: numeric(g => g.ratings.metacritic.score),
  price: numeric(g => g.price),
  short: numeric(g => g.story, 1),
  long: numeric(g => g.story)
};
function metric(symbol, value, label, title, cls = '') {
  return `<span class="metric ${cls}" title="${esc(title)}"><strong>${icon(symbol)}${esc(value)}</strong><span>${esc(label)}</span></span>`;
}
function chips(values) {
  return values.map(v => `<span class="chip">${esc(v)}</span>`).join('');
}
function saveLabel(g) {
  return saved.has(g.key) ? 'Remove ' + g.name + ' from saved games' : 'Save ' + g.name;
}
function card(g, grouped) {
  const genres = unique([...g.genres, ...g.steam_tags]).slice(0,3);
  const byRelease = $('sort').value.startsWith('release-');
  const sub = byRelease
    ? [g.release.pc_release_date || 'Release unknown', g.credits.developers.join(', ')]
    : [g.credits.developers.join(', '), g.release.publication_year, !grouped && monthName(g.month)];
  const meta = $('sort').value === 'meta';
  const open = openGameId === g.id;
  return `<article class="card" data-game="${g.id}">
    <div class="summary">
      <button class="toggle" aria-expanded="${open}" aria-controls="details-${g.id}" aria-label="${esc(g.name)}">
        <span class="cover">${g.cover ? `<img src="${esc(local(g.cover.path))}" alt="" loading="lazy">` : icon('game')}</span>
        <span class="identity">
          <span class="game-name">${esc(g.name)}</span>
          <span class="byline">${sub.filter(Boolean).map(esc).join(' <b>·</b> ')}</span>
          <span class="chips">${chips(genres)}</span>
        </span>
        <span class="metrics">
          ${meta ? metric('thumb',g.ratings.metacritic.score ?? '—','Metacritic','Metacritic score out of 100','rating') :
            metric('thumb',percent(g.steam),'Steam','Positive Steam reviews · ' + (g.ratings.steam.scope || 'Steam'), 'rating' + (g.steam != null && g.steam < 70 ? ' mixed' : ''))}
          ${metric('time',hours(g.story),'Main story','HowLongToBeat main story','story')}
          ${metric('tag',money(g.price,g.pricing.currency),'List price','Regular base game price','price')}
        </span>
        <span class="chevron">${icon('down')}</span>
      </button>
      <button class="save icon-button" aria-label="${esc(saveLabel(g))}" title="${esc(saveLabel(g))}" aria-pressed="${saved.has(g.key)}">${icon('bookmark')}</button>
    </div>
    <div class="details" id="details-${g.id}" ${open ? '' : 'hidden'}>${open ? details(g) : ''}</div>
  </article>`;
}
function badge(id, n) {
  const el = $(id).querySelector('.badge');
  el.hidden = !n;
  el.textContent = n || '';
}
function updateSaved() {
  $('saved').setAttribute('aria-pressed', savedOnly);
  badge('saved',games.filter(g => saved.has(g.key)).length);
}
function render() {
  const terms = fold($('search').value).split(' ').filter(Boolean);
  const order = $('sort').value;
  const filters = readFilters();
  const list = games.filter(g => matches(g,terms,filters)).sort(sorts[order]);
  const grouped = ['new','old'].includes(order);
  const filterCount = filters.count;
  updateSaved();
  $('results').hidden = !($('search').value || filterCount || savedOnly);
  $('result-count').textContent = list.length + ' of ' + count(games.length,'game');
  const groups = new Map();
  for (const g of list) {
    const heading = grouped ? monthName(g.month) : savedOnly ? 'Saved games' : 'All games';
    if (!groups.has(heading)) groups.set(heading,[]);
    groups.get(heading).push(g);
  }
  $('library').innerHTML = [...groups].map(([heading, items]) =>
    `<section class="bundle">
      <div class="group-header">
        <h2>${esc(heading)}</h2>
        <span class="total">${count(items.length,'game')}</span>
        <span class="line"></span>
      </div>
      ${items.map(g => card(g,grouped)).join('')}
    </section>`).join('') || `<div class="empty">${icon(savedOnly ? 'bookmark' : 'search')}<h2>${!games.length ? 'No games loaded' : savedOnly && !games.some(g => saved.has(g.key)) ? 'No saved games yet' : 'No matching games'}</h2>
    <p>${!games.length ? 'Check index.json and your monthly files.' : savedOnly && !games.some(g => saved.has(g.key)) ? 'Use the bookmark on a game to save it here.' : 'Try another search or clear your filters.'}</p>
    ${games.length ? '<button class="control clear-all">Show all games</button>' : ''}</div>`;
}

function facts(pairs) {
  return '<dl>' + pairs.filter(([,v]) => v !== '' && v != null).map(([k,v]) =>
    `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('') + '</dl>';
}
function overview(g) {
  const p = g.pricing;
  const edition = [g.edition, g.release.early_access && 'Early access'].filter(Boolean).join(' · ');
  const dlc = g.included_dlc.map(d =>
    link(d.storefront_url,d.name) + (d.regular_price_usd == null ? '' : ' (' + money(d.regular_price_usd) + ')'));
  return `<p class="description">${esc(g.description.short || 'No description available.')}</p>
    ${facts([
      ['Edition',edition], ['PC release',g.release.pc_release_date],
      ['Original release',g.release.original_publication_year !== g.release.publication_year ? g.release.original_publication_year : null],
      ['Publisher',g.credits.publishers.join(', ')], ['Genres',g.genres.join(', ')],
      ['Base price',money(g.price,p.currency) + (p.current_base_game_price != null && p.current_base_game_price !== g.price ?
        ' · ' + money(p.current_base_game_price,p.currency) + ' on ' + g.retrieved : '')],
      ['Similar games',g.similar_games.join(', ')]
    ])}
    ${dlc.length ? `<div class="dlc"><b>Included DLC</b> ${dlc.join(' · ')}</div>` : ''}`;
}
function ratings(g) {
  const {steam:s,metacritic:mc,opencritic:oc} = g.ratings;
  const h = g.playtime.howlongtobeat;
  const reviews = n => n == null ? '' : ' · ' + n.toLocaleString('en-US') + ' reviews';
  return `<div class="split"><div><h3>Review scores</h3>
    ${facts([
      ['Steam',percent(g.steam) + reviews(s.review_count)],
      ['Last ' + s.recent.window_days + ' days',percent(s.recent.positive_percent) + reviews(s.recent.review_count)],
      ['At bundle launch',percent(s.bundle_release_positive_percent)],
      ['Metacritic',mc.score ?? '—'], ['OpenCritic',oc.score ?? '—']
    ])}
    <small>${esc(s.review_count_scope || s.scope)}</small></div>
    <div><h3>HowLongToBeat</h3>
    ${facts([['Main story',hours(h.main_story_hours)],['With extras',hours(h.main_plus_extras_hours)],['Completionist',hours(h.completionist_hours)]])}
    <h3>Steam playtime</h3>
    ${facts([['Median',hours(g.playtime.steam_median_hours)]])}
    <small>Includes players who haven’t finished the game.</small></div></div>`;
}
function compatibility(g) {
  const c = g.compatibility;
  const features = unique(c.features.map(f => f.startsWith('#category_') ? f.slice(10).replaceAll('_',' ') : f));
  return `${facts([
    ['Redemption',g.redemption.storefront],
    ['Native platforms',g.operating_systems.map(x=>osNames[x] || x).join(', ') || '—'],
    ['Steam Deck',g.deck ?? 'Unknown'],
    ['Controller',c.controller_support || (features.includes('Partial Controller Support') ? 'Partial' : '—')]
  ])}
  ${features.length ? '<h3>Features</h3><div class="chips">' + chips(features) + '</div>' : ''}
  ${g.steam_tags.length ? '<h3>Steam tags</h3><div class="chips">' + chips(unique(g.steam_tags)) + '</div>' : ''}`;
}
function sources(g) {
  const r = g.ratings, s = r.steam;
  const entries = [
    ['Bundle lineup',g.sources.lineup], ['Steam metadata',g.sources.steam_metadata],
    ['Steam store',g.redemption.steam_listing_url],['Description',g.description.source],
    ['Pricing',g.pricing.source], ['Steam Deck',g.compatibility.steam_deck.source],
    ['Steam reviews',s.source],['Review count',s.review_count_source],['Recent reviews',s.recent.source],
    ['Bundle launch',s.bundle_release_source],['Metacritic',r.metacritic.source],['OpenCritic',r.opencritic.source],
    ['HowLongToBeat',g.playtime.howlongtobeat.source],['Steam median',g.playtime.steam_median_source]
  ];
  const media = g.media;
  const notes = unique([g.description.note, ...media.images.map(i=>i.note),media.youtube_trailer?.note]);
  return `<p>Retrieved ${esc(g.retrieved)} · <a href="${esc(local(g.file))}" target="_blank" rel="noopener">Monthly JSON${icon('arrow')}</a></p>
    <div class="links">${entries.filter(([,url])=>url).map(([label,url])=>link(url,label)).join('')}</div>
    <h3>Media</h3><div class="links">
    ${media.local_media_page ? `<a href="${esc(local(media.local_media_page))}" target="_blank" rel="noopener">Local media page${icon('arrow')}</a>` : ''}
    ${media.images.map((img,i) => link(img.source_url, img.type === 'gameplay_screenshot' ? 'Screenshot ' + (g.shots.indexOf(img)+1) : img.type.replaceAll('_',' '))).join('')}
    </div>
    ${notes.map(note => `<small>${esc(note)}</small>`).join('')}
    ${media.steam_trailers.length ? `<h3>Steam trailers · HLS streams</h3><div class="links">${media.steam_trailers.map(t=>link(t.stream_url,t.title)).join('')}</div>` : ''}`;
}
const panes = {Overview:overview, 'Ratings & time':ratings, Compatibility:compatibility, Sources:sources};
function details(g) {
  const gallery = g.shots.length ? `<div class="gallery">
    <button class="preview" aria-label="Enlarge screenshot of ${esc(g.name)}">
      <img src="${esc(local(g.shots[0].path))}" loading="lazy" alt="Gameplay screenshot of ${esc(g.name)}">
      <span>${icon('zoom')}</span>
    </button>
    <div class="thumbs">${g.shots.map((shot,i) =>
      `<button data-shot="${i}" aria-pressed="${i===0}" aria-label="Show screenshot ${i+1}"><img src="${esc(local(shot.path))}" loading="lazy" alt=""></button>`
    ).join('')}</div>
    ${!g.media.storefront_media_verified && g.shots[0].source_storefront ? '<small>Images from ' + esc(g.shots[0].source_storefront) + '</small>' : ''}
  </div>` : '';
  return `${gallery}<div class="information">
    <div class="tabs" role="group" aria-label="Game information">${Object.keys(panes).map((name,i)=>
      `<button data-pane="${esc(name)}" aria-pressed="${!i}">${esc(name)}</button>`).join('')}</div>
    <div class="pane">${overview(g)}</div>
    <div class="actions">
      ${g.media.local_media_page || g.media.youtube_trailer ? `<button class="action primary trailer">${icon('play')}${g.media.youtube_trailer ? 'Watch trailer' : 'View media'}</button>` : ''}
      ${link(g.redemption.listing_url, 'View on ' + g.redemption.storefront, 'action')}
    </div>
  </div>`;
}
// Shrink the open card's screenshots until the whole card fits in the viewport.
const minGalleryWidth = 200;
function fitGallery() {
  const card = $('library').querySelector('.toggle[aria-expanded="true"]')?.closest('.card');
  const gallery = card?.querySelector('.gallery');
  if (!gallery) return;
  const panel = card.querySelector('.details');
  const fittedWidth = () => {
    // clientHeight stays put when a mobile browser's address bar slides away.
    const room = document.documentElement.clientHeight - (card.offsetHeight - gallery.offsetHeight) - 2;
    const images = gallery.querySelector('.preview').offsetHeight + gallery.querySelector('.thumbs').offsetHeight;
    const content = gallery.lastElementChild.getBoundingClientRect().bottom - gallery.getBoundingClientRect().top;
    if (content <= room) return Infinity;
    // Image heights scale with the gallery width. Gaps and captions do not.
    return Math.floor(gallery.offsetWidth * (room - (content - images)) / images);
  };
  panel.style.removeProperty('--gallery-fit');
  panel.classList.remove('beside');
  let width = fittedWidth();
  // When height is tight, put stacked screenshots beside the text if there is room.
  if (width < 320 && panel.clientWidth >= 560) {
    panel.classList.add('beside');
    width = fittedWidth();
  }
  if (width < Infinity) panel.style.setProperty('--gallery-fit', Math.max(minGalleryWidth, width) + 'px');
}
new ResizeObserver(fitGallery).observe($('library'));
addEventListener('resize', fitGallery);
function toggleCard(button, game) {
  const previous = $('library').querySelector('.toggle[aria-expanded="true"]');
  if (previous) {
    previous.setAttribute('aria-expanded', 'false');
    $(previous.getAttribute('aria-controls')).hidden = true;
  }
  openGameId = openGameId === game.id ? null : game.id;
  if (openGameId === null) {
    button.closest('.card').scrollIntoView({block: 'center'});
    return;
  }

  const panel = $(button.getAttribute('aria-controls'));
  if (!panel.hasChildNodes()) panel.innerHTML = details(game);
  panel.hidden = false;
  button.setAttribute('aria-expanded', 'true');
  fitGallery();
  // Closing a tall card above this one can move the new heading offscreen.
  button.closest('.card').scrollIntoView({block: 'start'});
}
function selectShot(el,g,i) {
  el.querySelectorAll('[data-shot]').forEach(b=>b.setAttribute('aria-pressed', Number(b.dataset.shot)===i));
  el.querySelector('.preview img').src = local(g.shots[i].path);
}
const dialog = $('lightbox');
let activeShot = null;
function showShot(offset) {
  const {el, g} = activeShot;
  const n = g.shots.length;
  const i = activeShot.i = (activeShot.i + offset + n) % n;
  selectShot(el,g,i);
  $('media-content').querySelector('img').src = local(g.shots[i].path);
  $('media-footer').innerHTML = `<span aria-live="polite">Screenshot ${i+1} of ${n}</span>${link(g.shots[i].source_url, 'Source')}`;
}
function openMedia(el,g,trailer) {
  $('media-title').textContent = g.name;
  if (trailer) {
    const m = g.media;
    const embed = m.youtube_trailer?.embed_url;
    const direct = /^https:\/\/(www\.)?youtube(-nocookie)?\.com\/embed\//i.test(embed);
    const src = direct ? embed : m.local_media_page && local(m.local_media_page);
    if (!src) return;
    $('media-content').innerHTML = `<iframe class="${direct ? '' : 'local-media'}" src="${esc(src)}" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen title="${esc(g.name)} media"></iframe>`;
    const slides = m.slideshow_fallback && m.local_media_page ?
      `<a href="${esc(local(m.local_media_page))}" target="_blank" rel="noopener">Local slideshow${icon('arrow')}</a>` : '';
    $('media-footer').innerHTML = slides + (m.youtube_trailer ? link(m.youtube_trailer.watch_url,'Watch on YouTube') : '');
  } else {
    const i = Number(el.querySelector('[data-shot][aria-pressed="true"]').dataset.shot);
    activeShot = {el,g,i};
    $('media-content').innerHTML = `<img alt="${esc(g.name)} gameplay">
      <button class="prev icon-button" aria-label="Previous screenshot">${icon('prev')}</button>
      <button class="next icon-button" aria-label="Next screenshot">${icon('next')}</button>`;
    showShot(0);
  }
  dialog.showModal();
}
$('close').onclick = () => dialog.close();
dialog.addEventListener('click',e => {
  if (e.target === dialog) dialog.close();
  if (e.target.closest('.prev')) showShot(-1);
  if (e.target.closest('.next')) showShot(1);
});
dialog.addEventListener('close',() => {
  $('media-content').replaceChildren();
  activeShot = null;
});
// Up/down arrows step through open cards, or move the selection (keyboard focus) when none is open.
function stepCard(step) {
  const cards = [...$('library').querySelectorAll('.card')];
  if (!cards.length) return;
  const toggle = card => card.querySelector('.toggle');
  const open = cards.findIndex(card => toggle(card).getAttribute('aria-expanded') === 'true');
  if (open >= 0) {
    const next = cards[open + step];
    if (!next) return;
    toggle(next).focus({preventScroll:true});
    toggleCard(toggle(next), games[next.dataset.game]);
    return;
  }
  const height = document.documentElement.clientHeight;
  const selected = cards.indexOf(document.activeElement.closest('.card'));
  const rect = cards[selected]?.getBoundingClientRect();
  if (rect && rect.bottom > 0 && rect.top < height) {
    const next = cards[selected + step];
    if (!next) return;
    toggle(next).focus({preventScroll:true});
    next.scrollIntoView({block:'center'});
    return;
  }
  const distance = card => {
    const {top, bottom} = card.getBoundingClientRect();
    return Math.abs((top + bottom - height) / 2);
  };
  const nearest = cards.reduce((a,b) => distance(b) < distance(a) ? b : a);
  toggle(nearest).focus({preventScroll:true});
  nearest.scrollIntoView({block:'nearest'});
}
// Left/right arrows cycle through the open card's information tabs.
function stepPane(step) {
  const card = $('library').querySelector('.toggle[aria-expanded="true"]')?.closest('.card');
  if (!card) return false;
  const tabs = [...card.querySelectorAll('[data-pane]')];
  const current = tabs.findIndex(tab => tab.getAttribute('aria-pressed') === 'true');
  const next = tabs[(current + step + tabs.length) % tabs.length];
  // Replacing the pane would drop focus from any link inside it.
  if (document.activeElement.closest('.tabs,.pane')) next.focus({preventScroll:true});
  next.click();
  return true;
}
// Space opens and closes the open card's full-size screenshot. Enter still activates focused buttons.
let spaceHandled = false;
function toggleScreenshot() {
  if (dialog.open) {
    if (!activeShot) return false;
    dialog.close();
    return true;
  }
  const card = $('library').querySelector('.toggle[aria-expanded="true"]')?.closest('.card');
  if (!card?.querySelector('.preview')) return false;
  openMedia(card, games[card.dataset.game], false);
  return true;
}
document.addEventListener('keyup',e=>{
  // Some browsers click the focused button when Space is released.
  if (e.key===' ' && spaceHandled) {
    e.preventDefault();
    spaceHandled = false;
  }
});
document.addEventListener('keydown',e=>{
  if (e.key===' ' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.target.matches('input,select')) {
    // Holding the key down should toggle only once.
    if (e.repeat ? spaceHandled : (spaceHandled = toggleScreenshot())) e.preventDefault();
    return;
  }
  if (dialog.open) {
    if (activeShot && ['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      showShot(e.key==='ArrowLeft' ? -1 : 1);
    }
  } else if (e.key==='/' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.matches('input,select')) {
    e.preventDefault();
    $('search').focus();
  } else if (['ArrowUp','ArrowDown'].includes(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.target.matches('input,select')) {
    e.preventDefault();
    stepCard(e.key==='ArrowUp' ? -1 : 1);
  } else if (['ArrowLeft','ArrowRight'].includes(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.target.matches('input,select')) {
    if (stepPane(e.key==='ArrowLeft' ? -1 : 1)) e.preventDefault();
  }
});
$('library').addEventListener('click',e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.matches('.clear-all')) return reset();
  const el = btn.closest('.card');
  const g = games[el.dataset.game];
  if (btn.matches('.toggle')) return toggleCard(btn,g);
  if (btn.matches('.save')) {
    if (saved.has(g.key)) saved.delete(g.key);
    else saved.add(g.key);
    try { localStorage.setItem(storageKey,JSON.stringify([...saved])); }
    catch { warn('Browser storage is unavailable. Saved games will last until this page closes.'); }
    btn.setAttribute('aria-pressed',saved.has(g.key));
    btn.title = saveLabel(g);
    btn.setAttribute('aria-label',btn.title);
    updateSaved();
    if (savedOnly) render();
  } else if (btn.hasAttribute('data-pane')) {
    el.querySelectorAll('[data-pane]').forEach(b=>b.setAttribute('aria-pressed',b===btn));
    el.querySelector('.pane').innerHTML = panes[btn.dataset.pane](g);
  } else if (btn.hasAttribute('data-shot')) selectShot(el,g,Number(btn.dataset.shot));
  else if (btn.matches('.preview,.trailer')) openMedia(el,g,btn.matches('.trailer'));
});
function reset(all = true) {
  filterKeys.forEach(k=>$(k).value = '');
  $('genres').querySelectorAll('input').forEach(input => input.checked = false);
  $('match-any').checked = true;
  years.reset();
  story.reset();
  minimum.value = minimum.min;
  savedOnly = false;
  if (all) $('search').value = '';
  render();
}
$('reset').onclick = () => reset();
$('reset-filters').onclick = () => reset(false);
$('saved').onclick = () => { savedOnly = !savedOnly; render(); };
$('search').addEventListener('input',render);
$('sort').addEventListener('change',render);
// The native inputs provide keyboard controls. Pointer drags share a single track.
// With stops, the handles move between list positions and read() returns the listed values.
// gap is the smallest distance allowed between the handles.
function dualRange(id, {stops, gap = 0} = {}) {
  const rail = $(id);
  const [from, to] = rail.querySelectorAll('input');
  let drag = null;
  function reset() {
    from.value = from.min;
    to.value = to.max;
  }
  function configure(min, max) {
    from.min = to.min = min;
    from.max = to.max = max;
    from.disabled = to.disabled = min === max;
    reset();
  }
  function read() {
    const [low, high] = [from, to].map(input => stops ? stops[input.value] : input.valueAsNumber);
    const active = from.value !== from.min || to.value !== to.max;
    const span = to.max - from.min || 1;
    rail.style.setProperty('--start', percent(100 * (from.value - from.min) / span));
    rail.style.setProperty('--end', percent(100 * (to.value - from.min) / span));
    rail.classList.toggle('coincident', low === high);
    return {
      low, high, active, label: low === high ? String(low) : low + '–' + high,
      includes: n => !active || (n != null && n >= low && n <= high)
    };
  }
  function set(handle, value) {
    handle.valueAsNumber = handle === from ? Math.min(value, to.valueAsNumber - gap) : Math.max(value, from.valueAsNumber + gap);
  }
  rail.addEventListener('input', e => set(e.target, e.target.valueAsNumber));
  function move(e) {
    if (!drag || !rail.hasPointerCapture(e.pointerId)) return;
    const {handle, origin, scale, offset} = drag;
    const before = handle.value;
    set(handle, Number(from.min) + (e.clientX - origin - offset) * scale);
    if (handle.value !== before) handle.dispatchEvent(new Event('input', {bubbles:true}));
  }
  rail.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || from.disabled) return;
    const rect = rail.getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(rail).getPropertyValue('--radius'));
    const origin = rect.left + inset;
    const scale = (to.max - from.min) / (rect.width - 2 * inset);
    const pos = Number(from.min) + (e.clientX - origin) * scale;
    const middle = (from.valueAsNumber + to.valueAsNumber) / 2;
    const handle = pos < middle || (pos === middle && pos === Number(to.max)) ? from : to;
    const distance = (pos - handle.valueAsNumber) / scale;
    drag = {handle, origin, scale, offset: Math.abs(distance) <= inset ? distance : 0};
    rail.setPointerCapture(e.pointerId);
    handle.focus({preventScroll:true});
    move(e);
  });
  rail.addEventListener('pointermove', move);
  rail.addEventListener('lostpointercapture', () => { drag = null; });
  return {configure, read, reset};
}
$('filter-panel').addEventListener('input', render);
load();
