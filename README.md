# My Photo Album

## Run it
Needs Node 18 or newer.

    npm install
    npm run dev       # local preview
    npm run build     # finished site in dist/

The build must be served by a web server (`npm run preview`), not opened as a file.

## Add your own content

| What | Files go in | Then edit |
|---|---|---|
| Photos | `public/assets/images/` | `src/data/photos.js` |
| Albums | (uses photo ids or categories) | `src/data/albums.js` |
| Music | `public/assets/music/` | `src/data/playlist.js` |
| Cover art | `public/assets/covers/` | `src/data/playlist.js` |
| Name, hero photos, About text | | `src/data/site.js` |

- Set each photo's `width` and `height` to the real pixel size. This stops the page jumping while images load.
- WebP at about 1600 px on the long side and quality 80 is a good target.
- Every `id` must be unique. `site.js` and `albums.js` refer to photos by id, so check them after replacing the list.
- Category filters are built from whatever categories appear in `photos.js`.
- `scripts/make_samples.py` generated the placeholders. Delete it once you have your own files; running it again overwrites `photos.js`.

## Motion
- Hero stream speed: `SECONDS_PER_PHOTO` in `src/components/HeroStream.jsx`.
- If nothing moves at all, the device has animations turned off (Windows: Settings > Accessibility > Visual effects > Animation effects). The site follows that setting.

## How it differs from the brief
- Animation is written with CSS keyframes, transitions and IntersectionObserver. GSAP and Framer Motion are not used.
- Icons are a small local SVG set in place of Lucide. Styling is plain CSS, not Tailwind. No Three.js: the intro droplet is CSS.
- The visualizer is decorative. It moves while music plays but does not analyse the audio.
- iPhones and iPads ignore the in-page volume slider; use the device buttons there.
- The samples in this project are generated artwork and synthesized music, meant to be replaced.
- Publish only photos and music you have the right to share, and remember a public website can be seen by anyone.
