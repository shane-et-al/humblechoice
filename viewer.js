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
  zoom: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  // Brand marks from Simple Icons (CC0).
  steam: '<path fill="currentColor" stroke="none" d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z"/>',
  battlenet: '<path fill="currentColor" stroke="none" d="M18.94 8.296C15.9 6.892 11.534 6 7.426 6.332c.206-1.36.714-2.308 1.548-2.508 1.148-.275 2.4.48 3.594 1.854.782.102 1.71.28 2.355.429C12.747 2.013 9.828-.282 7.607.565c-1.688.644-2.553 2.97-2.448 6.094-2.2.468-3.915 1.3-5.013 2.495-.056.065-.181.227-.137.305.034.058.146-.008.194-.04 1.274-.89 2.904-1.373 5.027-1.676.303 3.333 1.713 7.56 4.055 10.952-1.28.502-2.356.536-2.946-.087-.812-.856-.784-2.318-.19-4.04a26.764 26.764 0 0 1-.807-2.254c-2.459 3.934-2.986 7.61-1.143 9.11 1.402 1.14 3.847.725 6.502-.926 1.505 1.672 3.083 2.74 4.667 3.094.084.015.287.043.332-.034.034-.06-.08-.124-.131-.149-1.408-.657-2.64-1.828-3.964-3.515 2.735-1.929 5.691-5.263 7.457-8.988 1.076.86 1.64 1.773 1.398 2.595-.336 1.131-1.615 1.84-3.403 2.185a27.697 27.697 0 0 1-1.548 1.826c4.634.16 8.08-1.22 8.458-3.565.286-1.786-1.295-3.696-4.053-5.17.696-2.139.832-4.04.346-5.588-.029-.08-.106-.27-.196-.27-.068 0-.067.13-.063.187.135 1.547-.263 3.2-1.062 5.19zm-8.533 9.869c-1.96-3.145-3.09-6.849-3.082-10.594 3.702-.124 7.474.748 10.714 2.627-1.743 3.269-4.385 6.1-7.633 7.966h.001z"/>',
  mac: '<path fill="currentColor" stroke="none" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>',
  linux: '<path fill="currentColor" stroke="none" d="M12.504 0c-.155 0-.315.008-.48.021-4.226.333-3.105 4.807-3.17 6.298-.076 1.092-.3 1.953-1.05 3.02-.885 1.051-2.127 2.75-2.716 4.521-.278.832-.41 1.684-.287 2.489a.424.424 0 00-.11.135c-.26.268-.45.6-.663.839-.199.199-.485.267-.797.4-.313.136-.658.269-.864.68-.09.189-.136.394-.132.602 0 .199.027.4.055.536.058.399.116.728.04.97-.249.68-.28 1.145-.106 1.484.174.334.535.47.94.601.81.2 1.91.135 2.774.6.926.466 1.866.67 2.616.47.526-.116.97-.464 1.208-.946.587-.003 1.23-.269 2.26-.334.699-.058 1.574.267 2.577.2.025.134.063.198.114.333l.003.003c.391.778 1.113 1.132 1.884 1.071.771-.06 1.592-.536 2.257-1.306.631-.765 1.683-1.084 2.378-1.503.348-.199.629-.469.649-.853.023-.4-.2-.811-.714-1.376v-.097l-.003-.003c-.17-.2-.25-.535-.338-.926-.085-.401-.182-.786-.492-1.046h-.003c-.059-.054-.123-.067-.188-.135a.357.357 0 00-.19-.064c.431-1.278.264-2.55-.173-3.694-.533-1.41-1.465-2.638-2.175-3.483-.796-1.005-1.576-1.957-1.56-3.368.026-2.152.236-6.133-3.544-6.139zm.529 3.405h.013c.213 0 .396.062.584.198.19.135.33.332.438.533.105.259.158.459.166.724 0-.02.006-.04.006-.06v.105a.086.086 0 01-.004-.021l-.004-.024a1.807 1.807 0 01-.15.706.953.953 0 01-.213.335.71.71 0 00-.088-.042c-.104-.045-.198-.064-.284-.133a1.312 1.312 0 00-.22-.066c.05-.06.146-.133.183-.198.053-.128.082-.264.088-.402v-.02a1.21 1.21 0 00-.061-.4c-.045-.134-.101-.2-.183-.333-.084-.066-.167-.132-.267-.132h-.016c-.093 0-.176.03-.262.132a.8.8 0 00-.205.334 1.18 1.18 0 00-.09.4v.019c.002.089.008.179.02.267-.193-.067-.438-.135-.607-.202a1.635 1.635 0 01-.018-.2v-.02a1.772 1.772 0 01.15-.768c.082-.22.232-.406.43-.533a.985.985 0 01.594-.2zm-2.962.059h.036c.142 0 .27.048.399.135.146.129.264.288.344.465.09.199.14.4.153.667v.004c.007.134.006.2-.002.266v.08c-.03.007-.056.018-.083.024-.152.055-.274.135-.393.2.012-.09.013-.18.003-.267v-.015c-.012-.133-.04-.2-.082-.333a.613.613 0 00-.166-.267.248.248 0 00-.183-.064h-.021c-.071.006-.13.04-.186.132a.552.552 0 00-.12.27.944.944 0 00-.023.33v.015c.012.135.037.2.08.334.046.134.098.2.166.268.01.009.02.018.034.024-.07.057-.117.07-.176.136a.304.304 0 01-.131.068 2.62 2.62 0 01-.275-.402 1.772 1.772 0 01-.155-.667 1.759 1.759 0 01.08-.668 1.43 1.43 0 01.283-.535c.128-.133.26-.2.418-.2zm1.37 1.706c.332 0 .733.065 1.216.399.293.2.523.269 1.052.468h.003c.255.136.405.266.478.399v-.131a.571.571 0 01.016.47c-.123.31-.516.643-1.063.842v.002c-.268.135-.501.333-.775.465-.276.135-.588.292-1.012.267a1.139 1.139 0 01-.448-.067 3.566 3.566 0 01-.322-.198c-.195-.135-.363-.332-.612-.465v-.005h-.005c-.4-.246-.616-.512-.686-.71-.07-.268-.005-.47.193-.6.224-.135.38-.271.483-.336.104-.074.143-.102.176-.131h.002v-.003c.169-.202.436-.47.839-.601.139-.036.294-.065.466-.065zm2.8 2.142c.358 1.417 1.196 3.475 1.735 4.473.286.534.855 1.659 1.102 3.024.156-.005.33.018.513.064.646-1.671-.546-3.467-1.089-3.966-.22-.2-.232-.335-.123-.335.59.534 1.365 1.572 1.646 2.757.13.535.16 1.104.021 1.67.067.028.135.06.205.067 1.032.534 1.413.938 1.23 1.537v-.043c-.06-.003-.12 0-.18 0h-.016c.151-.467-.182-.825-1.065-1.224-.915-.4-1.646-.336-1.77.465-.008.043-.013.066-.018.135-.068.023-.139.053-.209.064-.43.268-.662.669-.793 1.187-.13.533-.17 1.156-.205 1.869v.003c-.02.334-.17.838-.319 1.35-1.5 1.072-3.58 1.538-5.348.334a2.645 2.645 0 00-.402-.533 1.45 1.45 0 00-.275-.333c.182 0 .338-.03.465-.067a.615.615 0 00.314-.334c.108-.267 0-.697-.345-1.163-.345-.467-.931-.995-1.788-1.521-.63-.4-.986-.87-1.15-1.396-.165-.534-.143-1.085-.015-1.645.245-1.07.873-2.11 1.274-2.763.107-.065.037.135-.408.974-.396.751-1.14 2.497-.122 3.854a8.123 8.123 0 01.647-2.876c.564-1.278 1.743-3.504 1.836-5.268.048.036.217.135.289.202.218.133.38.333.59.465.21.201.477.335.876.335.039.003.075.006.11.006.412 0 .73-.134.997-.268.29-.134.52-.334.74-.4h.005c.467-.135.835-.402 1.044-.7zm2.185 8.958c.037.6.343 1.245.882 1.377.588.134 1.434-.333 1.791-.765l.211-.01c.315-.007.577.01.847.268l.003.003c.208.199.305.53.391.876.085.4.154.78.409 1.066.486.527.645.906.636 1.14l.003-.007v.018l-.003-.012c-.015.262-.185.396-.498.595-.63.401-1.746.712-2.457 1.57-.618.737-1.37 1.14-2.036 1.191-.664.053-1.237-.2-1.574-.898l-.005-.003c-.21-.4-.12-1.025.056-1.69.176-.668.428-1.344.463-1.897.037-.714.076-1.335.195-1.814.12-.465.308-.797.641-.984l.045-.022zm-10.814.049h.01c.053 0 .105.005.157.014.376.055.706.333 1.023.752l.91 1.664.003.003c.243.533.754 1.064 1.189 1.637.434.598.77 1.131.729 1.57v.006c-.057.744-.48 1.148-1.125 1.294-.645.135-1.52.002-2.395-.464-.968-.536-2.118-.469-2.857-.602-.369-.066-.61-.2-.723-.4-.11-.2-.113-.602.123-1.23v-.004l.002-.003c.117-.334.03-.752-.027-1.118-.055-.401-.083-.71.043-.94.16-.334.396-.4.69-.533.294-.135.64-.202.915-.47h.002v-.002c.256-.268.445-.601.668-.838.19-.201.38-.336.663-.336zm7.159-9.074c-.435.201-.945.535-1.488.535-.542 0-.97-.267-1.28-.466-.154-.134-.28-.268-.373-.335-.164-.134-.144-.333-.074-.333.109.016.129.134.199.2.096.066.215.2.36.333.292.2.68.467 1.167.467.485 0 1.053-.267 1.398-.466.195-.135.445-.334.648-.467.156-.136.149-.267.279-.267.128.016.034.134-.147.332a8.097 8.097 0 01-.69.468zm-1.082-1.583V5.64c-.006-.02.013-.042.029-.05.074-.043.18-.027.26.004.063 0 .16.067.15.135-.006.049-.085.066-.135.066-.055 0-.092-.043-.141-.068-.052-.018-.146-.008-.163-.065zm-.551 0c-.02.058-.113.049-.166.066-.047.025-.086.068-.14.068-.05 0-.13-.02-.136-.068-.01-.066.088-.133.15-.133.08-.031.184-.047.259-.005.019.009.036.03.03.05v.02h.003z"/>',
  windows: '<path fill="currentColor" stroke="none" d="M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.5h9.5V22H2zM12.5 12.5H22V22h-9.5z"/>'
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
// Lowest good and mixed scores, following each site's own bands.
const scoreBands = {
  steam: [70, 40],      // Positive, Mixed, Negative
  metacritic: [75, 50], // Green, yellow, red
  opencritic: [75, 65]  // Mighty or Strong, Fair, Weak
};
const scoreClass = (type, n) => n == null ? '' : n >= scoreBands[type][0] ? 'good' : n >= scoreBands[type][1] ? 'mixed' : 'bad';
const deckClasses = {Verified:'good', Playable:'mixed', Unsupported:'bad'};
const storeIcons = {Steam:'steam', 'Battle.net':'battlenet'};
const fold = s => s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const storageKey = 'humble-choice:saved';
const games = [];
let openGameId = null;
let selectedPane = 'Overview'; // Shared by every card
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
      <button class="toggle" aria-expanded="${open}" aria-controls="details-${g.id}" aria-label="${esc(g.name)}${g.release.early_access ? ', Early Access' : ''}">
        <span class="cover">${g.cover ? `<img src="${esc(local(g.cover.path))}" alt="" loading="lazy">` : icon('game')}${g.release.early_access ? '<span class="early-access">Early Access</span>' : ''}</span>
        <span class="identity">
          <span class="game-name">${esc(g.name)}</span>
          <span class="byline">${sub.filter(Boolean).map(esc).join(' <b>·</b> ')}</span>
          <span class="chips">${chips(genres)}</span>
        </span>
        <span class="metrics">
          ${meta ? metric('thumb',g.ratings.metacritic.score ?? '—','Metacritic','Metacritic score out of 100',scoreClass('metacritic',g.ratings.metacritic.score)) :
            metric('thumb',percent(g.steam),'Steam','Positive Steam reviews · ' + (g.ratings.steam.scope || 'Steam'), scoreClass('steam',g.steam))}
          ${metric('time',hours(g.story),'HowLongToBeat','HowLongToBeat main story','story')}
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

// A value can be text or a list of {text, icon, cls, note} entries. cls colors the text but not the note.
function facts(pairs) {
  const value = v => !Array.isArray(v) ? esc(v) : v.map(x =>
    `<span class="fact">${paths[x.icon] ? icon(x.icon) : ''}<span class="${x.cls || ''}">${esc(x.text)}</span>${x.note ? `<span>${esc(x.note)}</span>` : ''}</span>`).join('');
  return '<dl>' + pairs.filter(([,v]) => v !== '' && v != null).map(([k,v]) =>
    `<div><dt>${esc(k)}</dt><dd>${value(v)}</dd></div>`).join('') + '</dl>';
}
function overview(g) {
  const p = g.pricing;
  const edition = [g.edition && {text:g.edition}, g.release.early_access && {text:'Early Access', cls:'early'}].filter(Boolean);
  const dlc = g.included_dlc.map(d =>
    link(d.storefront_url,d.name) + (d.regular_price_usd == null ? '' : ' (' + money(d.regular_price_usd) + ')'));
  return `<p class="description">${esc(g.description.short || 'No description available.')}</p>
    ${facts([
      ['Edition',edition.length ? edition : null], ['PC release',g.release.pc_release_date],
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
  const reviews = n => n == null ? '' : '· ' + n.toLocaleString('en-US') + ' reviews';
  const steam = (n, reviewCount) => [{text:percent(n), cls:scoreClass('steam',n), note:reviews(reviewCount)}];
  const critic = (type, n) => [{text:n ?? '—', cls:scoreClass(type,n)}];
  return `<div class="split"><div><h3>Review scores</h3>
    ${facts([
      ['Steam',steam(g.steam,s.review_count)],
      ['Last ' + s.recent.window_days + ' days',steam(s.recent.positive_percent,s.recent.review_count)],
      ['At bundle launch',steam(s.bundle_release_positive_percent)],
      ['Metacritic',critic('metacritic',mc.score)], ['OpenCritic',critic('opencritic',oc.score)]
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
    ['Redemption',[{text:g.redemption.storefront, icon:storeIcons[g.redemption.storefront] || 'tag'}]],
    ['Native platforms',g.operating_systems.length ? g.operating_systems.map(x=>({text:osNames[x] || x, icon:x})) : '—'],
    ['Steam Deck',[{text:g.deck ?? 'Unknown', cls:deckClasses[g.deck]}]],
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
    <div class="tabs" role="group" aria-label="Game information">${Object.keys(panes).map(name=>
      `<button data-pane="${esc(name)}" aria-pressed="${name===selectedPane}">${esc(name)}</button>`).join('')}</div>
    <div class="pane">${panes[selectedPane](g)}</div>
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
  else showPane(button.closest('.card'), game);
  panel.hidden = false;
  button.setAttribute('aria-expanded', 'true');
  fitGallery();
  // Closing a tall card above this one can move the new heading offscreen.
  button.closest('.card').scrollIntoView({block: 'start'});
}
function showPane(el,g) {
  el.querySelectorAll('[data-pane]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pane===selectedPane));
  el.querySelector('.pane').innerHTML = panes[selectedPane](g);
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
// The focused card counts as selected only while part of it is on screen.
function selectedCard() {
  const card = document.activeElement.closest('.card');
  const rect = card?.getBoundingClientRect();
  return rect && rect.bottom > 0 && rect.top < document.documentElement.clientHeight ? card : null;
}
// F saves or unsaves the open card, or the selected card when none is open.
function toggleSaved() {
  const open = $('library').querySelector('.toggle[aria-expanded="true"]')?.closest('.card');
  const card = open || selectedCard();
  if (!card) return;
  const index = [...$('library').querySelectorAll('.card')].indexOf(card);
  card.querySelector('.save').click();
  if (card.isConnected) return;
  // Unsaving in the Saved view removes the card, so select the one that took its place.
  const cards = $('library').querySelectorAll('.card');
  const next = cards[Math.min(index, cards.length - 1)];
  next?.querySelector('.toggle').focus({preventScroll:true});
  next?.scrollIntoView({block:'center'});
}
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
  const selected = cards.indexOf(selectedCard());
  if (selected >= 0) {
    const next = cards[selected + step];
    if (!next) return;
    toggle(next).focus({preventScroll:true});
    next.scrollIntoView({block:'center'});
    return;
  }
  const height = document.documentElement.clientHeight;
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
  } else if (e.key.toLowerCase()==='f' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.target.matches('input,select')) {
    e.preventDefault();
    if (!e.repeat) toggleSaved();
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
    selectedPane = btn.dataset.pane;
    showPane(el,g);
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
