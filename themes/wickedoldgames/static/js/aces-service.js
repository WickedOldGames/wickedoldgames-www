/**
 * What the stats page and the servers page share: the stats service, which keeps Aces' numbers apart from
 * Quetoo's by the product, and the tables of what it answers.
 *
 * Whoever plays chooses their own name, and whoever runs a server its name, map and scenario: nothing that the
 * service answers goes into the page but through `escapeHtml`.
 */
const API = document.currentScript.dataset.api;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
}

/** The text of a name, for the page, without the game's color escapes. */
function nameHtml(name) {
  return escapeHtml(String(name ?? '').replace(/\^[0-9]/g, ''));
}

const numberHtml = value => Number(value ?? 0).toLocaleString();

/** Asks the service, for Aces alone. */
async function ask(path, params = {}) {
  const res = await fetch(`${API}/${path}?${new URLSearchParams({ product: 'aces', ...params })}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function showNote(el, text) {
  el.innerHTML = `<p class="service-note">${escapeHtml(text)}</p>`;
}

/**
 * A table of rows. A column is its label, the HTML of a row's cell, whether it is a number, and the key that the
 * service sorts by, if it does: its first sort is upward for text, and downward for a number.
 *
 * @param sort     { key, dir }, or null for a table that is not sorted
 * @param rowHtml  the attributes of a row, and anything after it
 */
function tableHtml(columns, rows, sort = null, rowAttributes = () => '', afterRow = () => '') {
  const align = c => c.number ? ' class="number"' : '';
  const head = columns.map(c => {
    if (!c.key || !sort) return `<th${align(c)}>${c.label}</th>`;
    const arrow = sort.key !== c.key ? '' : sort.dir === 'asc' ? ' &#9650;' : ' &#9660;';
    return `<th${align(c)}><button data-sort="${c.key}">${c.label}${arrow}</button></th>`;
  }).join('');
  const body = rows.map((row, i) =>
    `<tr ${rowAttributes(row, i)}>${columns.map(c => `<td${align(c)}>${c.cell(row)}</td>`).join('')}</tr>${afterRow(row, i)}`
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
