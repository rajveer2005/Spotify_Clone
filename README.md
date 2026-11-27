# Music Playlist Manager (HTML + CSS + JS)

## Structure
- `index.html` – page shell
- `css/style.css` – all styles (responsive: 375 / 768 / 1440 px)
- `js/components.js` – reusable components (Button, IconBtn, Input, Modal, Empty, Skeleton, SongRow, PlaylistCard, PlayerBar)
- `js/app.js` – state, rendering, actions, drag & drop, simulated player
- `public/songs.json` – 12 sample songs, loaded with Axios

## Run
Axios loads `public/songs.json`, so serve the folder over HTTP (not file://):
`npx serve .` or VS Code "Live Server".

## Deploy
Netlify: drag the folder onto app.netlify.com/drop. Vercel: `npx vercel` in this folder (no build step).

## Assumptions
- Playlist names are unique ignoring case and surrounding spaces.
- Playback is simulated with a timer; clicking the progress bar seeks.
- Playlists are stored in localStorage under `pm_playlists_v1`.

## Improvements
- Real audio, shuffle/repeat, persist now-playing state
- Tests, keyboard-accessible drag & drop, light theme
