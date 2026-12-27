/**
 * What the stats page and the servers page share: the stats service, which keeps one game's numbers apart from
 * another's by the product that its script tag names, and the tables of what the service answers.
 *
 * Whoever plays chooses their own name, and whoever runs a server its name, map and scenario: nothing that the
 * service answers goes into the page but through `escapeHtml`.
 */
const { api: API, product: PRODUCT } = document.currentScript.dataset;

/** The game's own words. */
const WORDS = {
  aces: { player: 'Pilot', playing: 'flying', score: 'Points', kills: 'Kills' },
  quetoo: { player: 'Player', playing: 'playing', score: 'Score', kills: 'Frags' },
}[PRODUCT];

const $ = id => document.getElementById(id);

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
}

/** The text of a name, for the page, without the game's color escapes. */
function nameHtml(name) {
  return escapeHtml(String(name ?? '').replace(/\^[0-9]/g, ''));
}

/** A name in the colors of its escapes, ^0 to ^9. The game shows black, which is ^0, as white. */
const COLORS = ['#fff', '#f00', '#0f0', '#ff0', '#00f', '#0ff', '#f0f', '#fff', '#f80', '#888'];

function colorHtml(name) {
  return String(name ?? '').split(/(?=\^[0-9])/).map(part => {
    const color = /^\^([0-9])(.*)$/s.exec(part);
    if (!color) return escapeHtml(part);
    return color[2] ? `<span style="color: ${COLORS[color[1]]}">${escapeHtml(color[2])}</span>` : '';
  }).join('');
}

/** Quetoo's players color their names, and its pages are dark enough to show them. */
const playerHtml = PRODUCT === 'quetoo' ? colorHtml : nameHtml;

const numberHtml = value => Number(value ?? 0).toLocaleString();

/** Asks the service, for this game alone. */
async function ask(path, params = {}) {
  const res = await fetch(`${API}/${path}?${new URLSearchParams({ product: PRODUCT, ...params })}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function showNote(el, text) {
  el.innerHTML = `<p class="service-note">${escapeHtml(text)}</p>`;
}

/**
 * A table of rows. A column is its label, the HTML of a row's cell, whether it is a number, whether a phone is too
 * narrow for it, and the key that the service sorts by, if it does: its first sort is upward for text, and
 * downward for a number.
 *
 * @param sort     { key, dir }, or null for a table that is not sorted
 * @param rowHtml  the attributes of a row, and anything after it
 */
function tableHtml(columns, rows, sort = null, rowAttributes = () => '', afterRow = () => '') {
  const kind = c => c.number ? ' class="number"' : c.wide ? ' class="wide"' : '';
  const head = columns.map(c => {
    if (!c.key || !sort) return `<th${kind(c)}>${c.label}</th>`;
    const arrow = sort.key !== c.key ? '' : sort.dir === 'asc' ? ' &#9650;' : ' &#9660;';
    return `<th${kind(c)}><button data-sort="${c.key}">${c.label}${arrow}</button></th>`;
  }).join('');
  const body = rows.map((row, i) =>
    `<tr ${rowAttributes(row, i)}>${columns.map(c => `<td${kind(c)}>${c.cell(row)}</td>`).join('')}</tr>${afterRow(row, i)}`
  ).join('');
  return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/** Sorts by the heading that is chosen, or turns its order about, and loads the table again. */
function onSort(el, columns, sort, load) {
  el.addEventListener('click', e => {
    const button = e.target.closest('button[data-sort]');
    if (!button) return;
    const key = button.dataset.sort;
    sort.dir = sort.key === key ? (sort.dir === 'asc' ? 'desc' : 'asc') : columns.find(c => c.key === key).number ? 'desc' : 'asc';
    sort.key = key;
    load();
  });
}
