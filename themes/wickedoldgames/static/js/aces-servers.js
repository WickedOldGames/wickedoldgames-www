/** The public servers that are up, asked for again twice a minute. */
const $ = id => document.getElementById(id);

const sort = { key: 'num_clients', dir: 'desc' };
const open = new Set();
let servers = [];

const address = s => `${s.ip}:${s.port}`;
const flying = s => s.num_clients - ($('hide-bots').checked ? s.bots || 0 : 0);

const COLUMNS = [
  { label: 'Server', key: 'hostname', cell: s => `<button class="server-name">${nameHtml(s.hostname)}</button>` },
  { label: 'Map', key: 'map', cell: s => escapeHtml(s.map) + (s.scenario ? ` <span class="service-note">${escapeHtml(s.scenario)}</span>` : '') },
  { label: 'Pilots', key: 'num_clients', number: true, cell: s => `${flying(s)}/${escapeHtml(s.max_clients)}` },
  { label: '', number: true, cell: s => `<a class="btn" href="aces://${escapeHtml(address(s))}">Join</a>` },
];

const PLAYERS = [
  { label: 'Pilot', cell: p => nameHtml(p.name) },
  { label: 'Points', number: true, cell: p => escapeHtml(p.score) },
  { label: 'Ping', number: true, cell: p => p.ai ? '' : `${escapeHtml(p.ping)} ms` },
];

function render() {
  const el = $('servers'), hide = $('hide-empty').checked || $('hide-bots').checked;
  const shown = servers.filter(s => !hide || flying(s) > 0);
  if (!shown.length) {
    showNote(el, servers.length ? 'No one is flying just now.' : 'No server is up just now.');
    return;
  }
  el.innerHTML = tableHtml(COLUMNS, shown, sort, s => `class="server" data-address="${escapeHtml(address(s))}"`, s => {
    const players = s.players.filter(p => !p.ai || !$('hide-bots').checked);
    return `<tr class="server-players"${open.has(address(s)) ? '' : ' hidden'}><td colspan="${COLUMNS.length}">${
      players.length ? tableHtml(PLAYERS, players) : '<p class="service-note">No one is flying.</p>'}</td></tr>`;
  });
}

async function load() {
  try {
    servers = await ask('servers', { sort: sort.key, dir: sort.dir });
    $('updated').textContent = `Updated ${new Date().toLocaleTimeString()}`;
    render();
  } catch (e) {
    showNote($('servers'), `The servers did not load: ${e.message}`);
  }
}

$('servers').addEventListener('click', e => {
  const row = e.target.closest('tr.server');
  if (!row || e.target.closest('a')) return;
  row.nextElementSibling.hidden = !row.nextElementSibling.hidden;
  if (row.nextElementSibling.hidden) open.delete(row.dataset.address);
  else open.add(row.dataset.address);
});

// what the visitor hides is remembered, where their browser keeps anything
for (const id of ['hide-empty', 'hide-bots']) {
  try { $(id).checked = localStorage.getItem(`aces.${id}`) === 'true'; } catch (e) { /* not kept */ }
  $(id).addEventListener('change', () => {
    try { localStorage.setItem(`aces.${id}`, $(id).checked); } catch (e) { /* not kept */ }
    render();
  });
}
onSort($('servers'), COLUMNS, sort, load);

showNote($('servers'), 'Loading');
load();
setInterval(load, 30000);
