const KEY = 'pm_playlists_v1';
const $ = id => document.getElementById(id);
const loadPls = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };

const S = { songs: [], loading: true, error: '', pls: loadPls(), sel: null, q: '', genre: 'All', queue: [], idx: 0, playing: false, el: 0, modal: null, dragFrom: null };
const byId = id => S.songs.find(s => s.id === Number(id));
const cur = () => (S.queue.length ? byId(S.queue[S.idx]) : null);
const pl = () => S.pls.find(p => p.id === S.sel);
const mins = p => Math.round(p.songIds.reduce((a, id) => a + (byId(id)?.duration || 0), 0) / 60);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S.pls)); } catch (e) {} };

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  $('toasts').appendChild(t); setTimeout(() => t.remove(), 2200);
}

/* ---------- render ---------- */
function renderGenres() {
  const gs = ['All', ...new Set(S.songs.map(s => s.genre))];
  $('genres').innerHTML = gs.map(g => `<button class="chip ${g === S.genre ? 'active' : ''}" data-action="genre" data-id="${esc(g)}">${esc(g)}</button>`).join('');
}
function renderLibrary() {
  const list = $('songList');
  if (S.loading) return (list.innerHTML = Skeleton(6));
  if (S.error) return (list.innerHTML = Empty('⚠️', S.error, 'Please refresh the page.'));
  const q = S.q.trim().toLowerCase();
  const shown = S.songs.filter(s => (S.genre === 'All' || s.genre === S.genre) && (s.title + ' ' + s.artist).toLowerCase().includes(q));
  if (!shown.length) return (list.innerHTML = Empty('🔍', 'No results', 'Try a different search or genre.'));
  const c = cur();
  list.innerHTML = shown.map(s => SongRow({ song: s, active: c && c.id === s.id, playing: S.playing, actions: IconBtn({ icon: '＋', a: 'add', d: { id: s.id }, label: 'Add to playlist' }) })).join('');
}
function renderPlaylists() {
  $('newBtn').innerHTML = Button({ text: '+ New', a: 'new' });
  $('plList').innerHTML = S.pls.length ? S.pls.map(p => PlaylistCard({ pl: p, mins: mins(p), selected: p.id === S.sel })).join('') : '';
  const p = pl(), c = cur(), d = $('plDetail');
  if (!S.pls.length) return (d.innerHTML = Empty('🎶', 'No playlists yet', 'Create one to start adding songs.'));
  if (!p) return (d.innerHTML = Empty('👆', 'Select a playlist', 'Choose one to see its songs.'));
  const rows = p.songIds.map((id, i) => byId(id) && SongRow({
    song: byId(id), index: i, draggable: true, active: c && c.id === id, playing: S.playing,
    actions: IconBtn({ icon: '↑', a: 'up', d: { i }, dis: i === 0, label: 'Move up' }) + IconBtn({ icon: '↓', a: 'down', d: { i }, dis: i === p.songIds.length - 1, label: 'Move down' }) + IconBtn({ icon: '✕', a: 'remove', d: { i }, label: 'Remove' })
  })).join('');
  d.innerHTML = `<div class="detail">${Hero({ pl: p, mins: mins(p) })}${p.songIds.length ? `<ul class="list" id="plSongs">${rows}</ul>` : Empty('➕', 'This playlist is empty', 'Add songs from the library.')}</div>`;
}
function renderPlayer() { $('player').innerHTML = PlayerBar({ song: cur(), playing: S.playing }); updateProgress(); }
function updateProgress() {
  const c = cur(); if (!c || !$('pFill')) return;
  $('pFill').style.width = (S.el / c.duration * 100) + '%';
  $('pCur').textContent = fmt(S.el);
}
const renderAll = () => { renderLibrary(); renderPlaylists(); renderPlayer(); };

/* ---------- modals ---------- */
function openModal(m) { S.modal = m; drawModal(); const i = $('nameInput'); if (i) { i.focus(); i.select(); } }
function closeModal() { S.modal = null; $('modalRoot').innerHTML = ''; }
function drawModal(err = '') {
  const m = S.modal; let html = '';
  if (m.type === 'new' || m.type === 'rename')
    html = Modal({ title: m.type === 'new' ? 'New playlist' : 'Rename playlist', body: `<form id="nameForm">${Input({ id: 'nameInput', placeholder: 'Playlist name', value: m.value || '', error: err })}<div class="foot">${Button({ text: 'Cancel', v: 'ghost', a: 'close' })}${Button({ text: 'Save', type: 'submit' })}</div></form>` });
  else if (m.type === 'delete')
    html = Modal({ title: 'Delete playlist?', body: `<p class="meta">This will permanently delete “${esc(S.pls.find(p => p.id === m.id)?.name || '')}”.</p><div class="foot">${Button({ text: 'Cancel', v: 'ghost', a: 'close' })}${Button({ text: 'Delete', v: 'danger', a: 'confirm-delete' })}</div>` });
  else if (m.type === 'add') {
    const s = byId(m.id);
    const rows = S.pls.length ? S.pls.map(p => { const has = p.songIds.includes(s.id); return `<div class="pick"><span>${esc(p.name)}</span>${Button({ text: has ? 'Added' : 'Add', v: 'ghost', cls: 'btn-sm', a: 'add-to', d: { pid: p.id }, dis: has })}</div>`; }).join('') : '<p class="meta">Create a playlist first.</p>';
    html = Modal({ title: `Add “${esc(s.title)}” to…`, body: rows + `<div class="foot">${Button({ text: 'Close', v: 'ghost', a: 'close' })}</div>` });
  }
  $('modalRoot').innerHTML = html;
  const i = $('nameInput'); if (i && err) i.focus();
}

/* ---------- playback (simulated) ---------- */
function play(ids, idx) { S.queue = ids; S.idx = idx; S.el = 0; S.playing = true; renderAll(); }
function go(i) { S.idx = (i + S.queue.length) % S.queue.length; S.el = 0; renderAll(); }
setInterval(() => {
  const c = cur(); if (!S.playing || !c) return;
  S.el++; if (S.el >= c.duration) go(S.idx + 1); else updateProgress();
}, 1000);

/* ---------- actions ---------- */
const reorder = (arr, from, to) => { const a = [...arr]; a.splice(to, 0, a.splice(from, 1)[0]); return a; };
const actions = {
  tab: id => { document.body.classList.toggle('show-pl', id === 'pl'); document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.id === id)); },
  genre: id => { S.genre = id; renderGenres(); renderLibrary(); },
  play: (id, el) => { const i = el.dataset.i; const p = pl(); if (i !== '' && p) play(p.songIds, Number(i)); else { const q = S.q.trim().toLowerCase(); const ids = S.songs.filter(s => (S.genre === 'All' || s.genre === S.genre) && (s.title + ' ' + s.artist).toLowerCase().includes(q)).map(s => s.id); play(ids, ids.indexOf(Number(id))); } },
  playall: () => play(pl().songIds, 0),
  toggle: () => { S.playing = !S.playing; renderAll(); },
  next: () => go(S.idx + 1),
  prev: () => (S.el > 3 ? ((S.el = 0), updateProgress()) : go(S.idx - 1)),
  new: () => openModal({ type: 'new' }),
  rename: id => openModal({ type: 'rename', id: Number(id), value: S.pls.find(p => p.id === Number(id)).name }),
  delete: id => openModal({ type: 'delete', id: Number(id) }),
  'confirm-delete': () => { S.pls = S.pls.filter(p => p.id !== S.modal.id); if (S.sel === S.modal.id) S.sel = null; save(); closeModal(); renderAll(); toast('Playlist deleted'); },
  select: id => { S.sel = Number(id); renderPlaylists(); },
  add: id => openModal({ type: 'add', id: Number(id) }),
  'add-to': (_, el) => { const p = S.pls.find(x => x.id === Number(el.dataset.pid)); const sid = S.modal.id; if (p.songIds.includes(sid)) return toast('Already in playlist'); p.songIds.push(sid); save(); closeModal(); renderPlaylists(); toast(`Added to ${p.name}`); },
  remove: (_, el) => { pl().songIds.splice(Number(el.dataset.i), 1); save(); renderPlaylists(); toast('Song removed'); },
  up: (_, el) => { const i = Number(el.dataset.i); pl().songIds = reorder(pl().songIds, i, i - 1); save(); renderPlaylists(); },
  down: (_, el) => { const i = Number(el.dataset.i); pl().songIds = reorder(pl().songIds, i, i + 1); save(); renderPlaylists(); },
  close: () => closeModal(),
};

document.addEventListener('click', e => {
  if (e.target.id === 'pProg' || e.target.parentElement?.id === 'pProg') { const c = cur(), r = $('pProg').getBoundingClientRect(); if (c) { S.el = Math.floor((e.clientX - r.left) / r.width * c.duration); updateProgress(); } return; }
  const el = e.target.closest('[data-action]'); if (!el) return;
  const a = el.dataset.action;
  if (a === 'close-bg') { if (e.target === el) closeModal(); return; }
  if (el.classList.contains('pl') && e.target.closest('.btn')) return; // buttons inside card handle themselves
  if (el.disabled) return;
  actions[a]?.(el.dataset.id, el);
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'nameForm') return; e.preventDefault();
  const n = $('nameInput').value.trim(), m = S.modal;
  S.modal.value = n;
  if (!n) return drawModal('Name is required.');
  if (S.pls.some(p => p.name.toLowerCase() === n.toLowerCase() && p.id !== m.id)) return drawModal('A playlist with this name already exists.');
  if (m.type === 'new') { const id = Date.now(); S.pls.push({ id, name: n, songIds: [] }); S.sel = id; toast('Playlist created'); }
  else { S.pls.find(p => p.id === m.id).name = n; toast('Playlist renamed'); }
  save(); closeModal(); renderPlaylists();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.modal) closeModal(); });
$('search').addEventListener('input', e => { S.q = e.target.value; renderLibrary(); });

/* drag and drop reorder */
document.addEventListener('dragstart', e => { const li = e.target.closest?.('.song[draggable]'); if (li) { S.dragFrom = Number(li.dataset.i); li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const li = e.target.closest?.('.song[draggable]'); if (li && S.dragFrom !== null) { e.preventDefault(); document.querySelectorAll('.over').forEach(x => x.classList.remove('over')); li.classList.add('over'); } });
document.addEventListener('drop', e => { const li = e.target.closest?.('.song[draggable]'); if (li && S.dragFrom !== null) { e.preventDefault(); pl().songIds = reorder(pl().songIds, S.dragFrom, Number(li.dataset.i)); save(); S.dragFrom = null; renderPlaylists(); } });
document.addEventListener('dragend', () => { S.dragFrom = null; document.querySelectorAll('.dragging,.over').forEach(x => x.classList.remove('dragging', 'over')); });

/* ---------- init ---------- */
renderAll();
axios.get('public/songs.json')
  .then(r => { S.songs = r.data; })
  .catch(() => { S.error = 'Could not load songs.'; })
  .finally(() => { S.loading = false; renderGenres(); renderAll(); });
