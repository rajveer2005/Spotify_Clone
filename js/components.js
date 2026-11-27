// Reusable UI components: each returns an HTML string.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const attrs = d => Object.entries(d || {}).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ');
const svg = (p, n = 18) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="currentColor" aria-hidden="true"><path d="${p}"/></svg>`;
const I = {
  play: svg('M8 5v14l11-7z'), pause: svg('M6 5h4v14H6zm8 0h4v14h-4z'),
  next: svg('M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z'), prev: svg('M6 6h2v12H6zm3.5 6l8.5 6V6z'),
  plus: svg('M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z'), up: svg('M7 14l5-5 5 5z'), down: svg('M7 10l5 5 5-5z'),
  x: svg('M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z'),
};
const ICONS = { '＋': I.plus, '↑': I.up, '↓': I.down, '✕': I.x };
// Album art: gradient generated from an id, so every song/playlist has its own cover.
const Cover = (seed, size = '') => `<div class="cover ${size}" style="--h:${(Number(seed) * 47) % 360}">♪</div>`;

const Button = ({ text, v = 'primary', a, d, dis, cls = '', type = 'button' }) =>
  `<button type="${type}" class="btn btn-${v} ${cls}" ${a ? `data-action="${a}"` : ''} ${attrs(d)} ${dis ? 'disabled' : ''}>${text}</button>`;

const IconBtn = ({ icon, a, d, dis, label }) =>
  `<button class="ibtn" data-action="${a}" ${attrs(d)} ${dis ? 'disabled' : ''} aria-label="${label}" title="${label}">${ICONS[icon] || icon}</button>`;

const Input = ({ id, placeholder, value = '', error = '' }) =>
  `<div class="field ${error ? 'err' : ''}"><input id="${id}" placeholder="${placeholder}" value="${esc(value)}" autocomplete="off">${error ? `<small>${esc(error)}</small>` : ''}</div>`;

const Modal = ({ title, body }) =>
  `<div class="back" data-action="close-bg"><div class="modal" role="dialog" aria-modal="true"><h3>${title}</h3>${body}</div></div>`;

const Empty = (icon, title, text) => `<div class="empty"><div class="ic">${icon}</div><b>${title}</b>${text}</div>`;
const Skeleton = n => Array.from({ length: n }, () => '<li class="skel"></li>').join('');

const SongRow = ({ song, active, playing, actions = '', index, draggable }) =>
  `<li class="song ${active ? 'active' : ''}" ${draggable ? `draggable="true" data-i="${index}"` : ''}>
    <button class="play" data-action="play" data-id="${song.id}" data-i="${index ?? ''}" aria-label="Play ${esc(song.title)}">${Cover(song.id)}<span class="ov">${active && playing ? '<span class="eq"><i></i><i></i><i></i></span>' : I.play}</span></button>
    <div class="info"><div class="t">${esc(song.title)}</div><div class="s">${esc(song.artist)}</div></div>
    <span class="genre">${esc(song.genre)}</span><span class="dur">${fmt(song.duration)}</span><div class="acts">${actions}</div></li>`;

const PlaylistCard = ({ pl, mins, selected }) =>
  `<li class="pl ${selected ? 'sel' : ''}" data-action="select" data-id="${pl.id}">
    ${Cover(pl.id, 'lg')}
    <div class="t">${esc(pl.name)}</div><div class="s">Playlist · ${pl.songIds.length} songs · ${mins} min</div>
    <div class="acts">${Button({ text: 'Rename', v: 'ghost', cls: 'btn-sm', a: 'rename', d: { id: pl.id } })}${Button({ text: 'Delete', v: 'ghost', cls: 'btn-sm', a: 'delete', d: { id: pl.id } })}</div></li>`;

const Hero = ({ pl, mins }) =>
  `<div class="hero" style="--h:${(Number(pl.id) * 47) % 360}">${Cover(pl.id, 'xl')}<div class="hero-t"><span class="kicker">Playlist</span><h2>${esc(pl.name)}</h2><div class="meta">${pl.songIds.length} songs · ${mins} min</div></div></div>
   <div class="toolbar"><button class="big" data-action="playall" ${pl.songIds.length ? '' : 'disabled'} aria-label="Play all">${I.play}</button></div>`;

const PlayerBar = ({ song, playing }) =>
  `<div class="pbar"><div class="now">${song ? Cover(song.id) : '<div class="cover off">♪</div>'}<div class="info"><div class="t">${song ? esc(song.title) : 'Nothing playing'}</div><div class="s">${song ? esc(song.artist) : 'Pick a song to start'}</div></div></div>
    <div class="center"><div class="ctrl"><button class="ibtn" data-action="prev" ${song ? '' : 'disabled'} aria-label="Previous">${I.prev}</button>
    <button class="big" data-action="toggle" ${song ? '' : 'disabled'} aria-label="${playing ? 'Pause' : 'Play'}">${playing ? I.pause : I.play}</button>
    <button class="ibtn" data-action="next" ${song ? '' : 'disabled'} aria-label="Next">${I.next}</button></div>
    <div class="seek"><span id="pCur">0:00</span><div class="prog" id="pProg"><div id="pFill"></div></div><span id="pTot">${song ? fmt(song.duration) : '0:00'}</span></div></div></div>`;
