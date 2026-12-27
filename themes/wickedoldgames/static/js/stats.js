/** A game's leaderboard, and a player's own page, which the hash names by the player's id. */
function timeHtml(seconds) {
  const minutes = Math.floor(Number(seconds ?? 0) / 60);
  return minutes < 1 ? '&mdash;' : minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/** What the service counts, by the key that it sorts by: each is a column of the leaderboard, and a figure of a player's. */
const FIGURES = {
  points:      { label: 'Points',     cell: r => numberHtml(r.points) },
  objectives:  { label: 'Objectives', cell: r => numberHtml(r.objectives) },
  frags:       { label: WORDS.kills,  cell: r => numberHtml(r.frags) },
  assists:     { label: 'Assists',    cell: r => numberHtml(r.assists) },
  deaths:      { label: 'Deaths',     cell: r => numberHtml(r.deaths) },
  kd:          { label: 'K/D',        cell: r => (Number(r.frags) / (Number(r.deaths) || 1)).toFixed(2) },
  captures:    { label: 'Captures',   cell: r => numberHtml(r.captures) },
  time_played: { label: 'Time',       cell: r => timeHtml(r.time_played) },
};

/** Those that a game's leaderboard shows, which is by the first of them until a visitor sorts it. */
const SHOWN = {
  aces: ['points', 'objectives', 'frags', 'assists', 'deaths', 'time_played'],
  quetoo: ['frags', 'deaths', 'kd', 'captures', 'time_played'],
}[PRODUCT].map(key => ({ key, number: true, ...FIGURES[key] }));

const COLUMNS = [
  { label: '#', cell: r => `<span class="rank rank-${Number(r.rank)}">${Number(r.rank)}</span>` },
  { label: WORDS.player, key: 'name', cell: r => `<a href="#${escapeHtml(r.guid)}">${playerHtml(r.name) || 'Unknown'}</a>` },
  ...SHOWN,
];

const sort = { key: SHOWN[0].key, dir: 'desc' };

/**
 * The first day of a period, in UTC, as the service counts days. All time names a first day too, as the service
 * answers for this month when it is given none; and the last day is left to the service, whose today it is.
 */
function since(period) {
  const now = new Date();
  const [year, month, day] = [now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()];
  const first = {
    today: [year, month, day],
    week: [year, month, day - now.getUTCDay()],
    month: [year, month, 1],
    year: [year, 0, 1],
  }[period] ?? [1970, 0, 1];
  return { from: new Date(Date.UTC(...first)).toISOString().slice(0, 10) };
}

/** Whether bots count: a game whose page does not ask always counts them. */
const ai = () => $('ai')?.value ?? 1;

// an answer that comes after a later question's is not shown
let asked = 0;

async function loadLeaderboard() {
  const turn = ++asked, body = $('leaderboard-body');
  const params = { ai: ai(), limit: $('limit').value, sort: sort.key, dir: sort.dir, ...since($('period').value) };
  for (const [key, id] of [['name', 'search'], ['server', 'server'], ['level', 'level']]) {
    if ($(id).value.trim()) params[key] = $(id).value.trim();
  }
  try {
    const rows = await ask('stats', params);
    if (turn !== asked) return;
    if (rows.length) body.innerHTML = tableHtml(COLUMNS, rows, sort);
    else showNote(body, `No one has been ${WORDS.playing} here.`);
  } catch (e) {
    if (turn === asked) showNote(body, `The leaderboard did not load: ${e.message}`);
  }
}

const player = r => playerHtml(r.name);
const CARDS = [
  [`Kills by weapon`,  'kills_by_weapon',    'Weapon',     r => escapeHtml(r.weapon), WORDS.kills, 'frags'],
  [`Deaths by weapon`, 'deaths_by_weapon',   'Weapon',     r => escapeHtml(r.weapon), 'Deaths',    'deaths'],
  [`Kills by ${WORDS.player.toLowerCase()}`,  'kills_by_target',    WORDS.player, player, WORDS.kills, 'frags'],
  [`Deaths by ${WORDS.player.toLowerCase()}`, 'deaths_by_attacker', WORDS.player, player, 'Deaths',    'deaths'],
  [`Kills by map`,     'kills_by_level',     'Map',        r => escapeHtml(r.level),  WORDS.kills, 'frags'],
  [`Deaths by map`,    'deaths_by_level',    'Map',        r => escapeHtml(r.level),  'Deaths',    'deaths'],
  [`Captures by map`,  'captures_by_level',  'Map',        r => escapeHtml(r.level),  'Captures',  'captures'],
].filter(([, key]) => key !== 'captures_by_level' || SHOWN.some(c => c.key === 'captures'));

async function loadPlayer(guid) {
  const body = $('player-body');
  $('player-name').textContent = '';
  $('player-aliases').textContent = '';
  showNote(body, 'Loading');
  try {
    const p = await ask(`stats/${guid}`, { ai: ai(), ...since($('player-period').value) });
    if (guid !== playerOfHash()) return;

    // Quetoo names everyone "newbie" who has not chosen a name, so another of a player's names comes first
    const named = a => !/^newbie$/i.test(String(a.name).replace(/\^[0-9]/g, ''));
    const [name, ...others] = [...p.aliases.filter(named), ...p.aliases.filter(a => !named(a))].map(player);
    const listed = $('leaderboard-body').querySelector(`a[href="#${guid}"]`);
    $('player-name').innerHTML = name ?? (listed ? listed.innerHTML : WORDS.player);
    $('player-aliases').innerHTML = others.length ? `Also ${WORDS.playing} as ${others.join(', ')}` : '';

    const figures = [
      { label: 'Rank', cell: () => p.rank ? `<span class="rank rank-${Number(p.rank)}">#${Number(p.rank)}</span>` : '&mdash;' },
      ...SHOWN,
    ];
    // Quetoo's players can be their own worst enemy, and are told so
    if (p.nemesis && (p.nemesis.guid !== guid || PRODUCT === 'quetoo')) {
      figures.push({ label: `Nemesis <small>${numberHtml(p.nemesis.deaths)} kills</small>`,
        cell: () => `<a class="nemesis" href="#${escapeHtml(p.nemesis.guid)}">${player(p.nemesis)}</a>` });
    }

    body.innerHTML = `<dl class="figures">${figures.map(f => `<div><dt>${f.label}</dt><dd>${f.cell(p)}</dd></div>`).join('')}</dl>
      <div class="player-cards">${CARDS.map(([title, key, what, cell, count, field]) => `<section><h3>${title}</h3>${
        p[key]?.length ? tableHtml([{ label: what, cell }, { label: count, number: true, cell: r => numberHtml(r[field]) }], p[key])
                       : '<p class="service-note">None yet.</p>'}</section>`).join('')}</div>`;
  } catch (e) {
    showNote(body, `The ${WORDS.player.toLowerCase()}'s stats did not load: ${e.message}`);
  }
}

const playerOfHash = () => /^#[a-f0-9]{64}$/.test(location.hash) ? location.hash.slice(1) : null;

function route() {
  const guid = playerOfHash();
  $('player').hidden = !guid;
  $('leaderboard').hidden = !!guid;
  if (guid) loadPlayer(guid);
}

async function loadOptions() {
  try {
    const { servers, levels } = await ask('options');
    for (const [id, names] of [['server', servers], ['level', levels]]) {
      $(id).insertAdjacentHTML('beforeend', names.map(n => `<option value="${escapeHtml(n)}">${nameHtml(n)}</option>`).join(''));
    }
  } catch (e) { /* the leaderboard says so, and the lists hold "all" alone */ }
}

let typing;
$('search').addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(loadLeaderboard, 300); });
for (const id of ['server', 'level', 'ai', 'period', 'limit']) $(id)?.addEventListener('change', loadLeaderboard);
$('player-period').addEventListener('change', route);
$('back').addEventListener('click', () => { location.hash = ''; });
window.addEventListener('hashchange', route);
onSort($('leaderboard-body'), COLUMNS, sort, loadLeaderboard);

showNote($('leaderboard-body'), 'Loading');
loadOptions();
loadLeaderboard();
route();
