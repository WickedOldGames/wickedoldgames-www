/** The leaderboard, and a pilot's own page, which the hash names by the pilot's id. */
const $ = id => document.getElementById(id);

const sort = { key: 'points', dir: 'desc' };

function timeHtml(seconds) {
  const minutes = Math.floor(Number(seconds ?? 0) / 60);
  return minutes < 1 ? '&mdash;' : minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

const COLUMNS = [
  { label: '#',          cell: r => r.rank },
  { label: 'Pilot',      key: 'name',        cell: r => `<a href="#${escapeHtml(r.guid)}">${nameHtml(r.name) || 'Unknown'}</a>` },
  { label: 'Points',     key: 'points',      number: true, cell: r => numberHtml(r.points) },
  { label: 'Objectives', key: 'objectives',  number: true, cell: r => numberHtml(r.objectives) },
  { label: 'Kills',      key: 'frags',       number: true, cell: r => numberHtml(r.frags) },
  { label: 'Assists',    key: 'assists',     number: true, cell: r => numberHtml(r.assists) },
  { label: 'Deaths',     key: 'deaths',      number: true, cell: r => numberHtml(r.deaths) },
  { label: 'Time',       key: 'time_played', number: true, cell: r => timeHtml(r.time_played) },
];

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

// an answer that comes after a later question's is not shown
let asked = 0;

async function loadLeaderboard() {
  const turn = ++asked, body = $('leaderboard-body');
  const params = { ai: 1, limit: $('limit').value, sort: sort.key, dir: sort.dir, ...since($('period').value) };
  for (const [key, id] of [['name', 'search'], ['server', 'server'], ['level', 'level']]) {
    if ($(id).value.trim()) params[key] = $(id).value.trim();
  }
  try {
    const rows = await ask('stats', params);
    if (turn !== asked) return;
    if (rows.length) body.innerHTML = tableHtml(COLUMNS, rows, sort);
    else showNote(body, 'No pilot has flown here yet.');
  } catch (e) {
    if (turn === asked) showNote(body, `The leaderboard did not load: ${e.message}`);
  }
}

const CARDS = [
  ['Kills by weapon',  'kills_by_weapon',    'Weapon', r => escapeHtml(r.weapon), 'Kills',  'frags'],
  ['Deaths by weapon', 'deaths_by_weapon',   'Weapon', r => escapeHtml(r.weapon), 'Deaths', 'deaths'],
  ['Kills by pilot',   'kills_by_target',    'Pilot',  r => nameHtml(r.name),     'Kills',  'frags'],
  ['Deaths by pilot',  'deaths_by_attacker', 'Pilot',  r => nameHtml(r.name),     'Deaths', 'deaths'],
  ['Kills by map',     'kills_by_level',     'Map',    r => escapeHtml(r.level),  'Kills',  'frags'],
  ['Deaths by map',    'deaths_by_level',    'Map',    r => escapeHtml(r.level),  'Deaths', 'deaths'],
];

async function loadPilot(guid) {
  const body = $('pilot-body');
  $('pilot-name').textContent = '';
  $('pilot-aliases').textContent = '';
  showNote(body, 'Loading');
  try {
    const p = await ask(`stats/${guid}`, { ai: 1, ...since($('pilot-period').value) });
    if (guid !== pilotOfHash()) return;

    const [name, ...others] = p.aliases.map(a => nameHtml(a.name));
    const listed = $('leaderboard-body').querySelector(`a[href="#${guid}"]`);
    $('pilot-name').innerHTML = name ?? (listed ? listed.innerHTML : 'A pilot');
    $('pilot-aliases').innerHTML = others.length ? `Also flies as ${others.join(', ')}` : '';

    const figures = [
      ['Rank', p.rank ? `#${p.rank}` : '&mdash;'], ['Points', numberHtml(p.points)], ['Objectives', numberHtml(p.objectives)],
      ['Kills', numberHtml(p.frags)], ['Assists', numberHtml(p.assists)], ['Deaths', numberHtml(p.deaths)], ['Time', timeHtml(p.time_played)],
    ];
    if (p.nemesis && p.nemesis.guid !== guid) figures.push(['Nemesis', nameHtml(p.nemesis.name)]);

    body.innerHTML = `<dl class="aircraft-stats pilot-figures">${figures.map(([dt, dd]) => `<div><dt>${dt}</dt><dd>${dd}</dd></div>`).join('')}</dl>
      <div class="pilot-cards">${CARDS.map(([title, key, what, cell, count, field]) => `<section><h3>${title}</h3>${
        p[key].length ? tableHtml([{ label: what, cell }, { label: count, number: true, cell: r => numberHtml(r[field]) }], p[key])
                      : '<p class="service-note">None yet.</p>'}</section>`).join('')}</div>`;
  } catch (e) {
    showNote(body, `The pilot's stats did not load: ${e.message}`);
  }
}

const pilotOfHash = () => /^#[a-f0-9]{64}$/.test(location.hash) ? location.hash.slice(1) : null;

function route() {
  const guid = pilotOfHash();
  $('pilot').hidden = !guid;
  $('leaderboard').hidden = !!guid;
  if (guid) loadPilot(guid);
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
for (const id of ['server', 'level', 'period', 'limit']) $(id).addEventListener('change', loadLeaderboard);
$('pilot-period').addEventListener('change', route);
$('back').addEventListener('click', () => { location.hash = ''; });
window.addEventListener('hashchange', route);
onSort($('leaderboard-body'), COLUMNS, sort, loadLeaderboard);

showNote($('leaderboard-body'), 'Loading');
loadOptions();
loadLeaderboard();
route();
