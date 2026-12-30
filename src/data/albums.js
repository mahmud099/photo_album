import { photos } from './photos.js';

// An album takes either a whole category or a hand-picked list of photo ids.
export const albums = [
  { id: 'still-places', title: 'Still Places', description: 'Forests, ridges and open water.', category: 'Nature', coverId: 2 },
  { id: 'far-from-home', title: 'Far From Home', description: 'Cities after dark and the roads between.', category: 'Travel', coverId: 13 },
  { id: 'our-people', title: 'Our People', description: 'Evenings that ran long.', category: 'Friends', coverId: 21 },
  { id: 'golden-hour', title: 'Golden Hour', description: 'Hand-picked light from across the years.', ids: [6, 15, 19, 22, 27, 40], coverId: 6 },
  { id: 'everyday', title: 'Everyday Rituals', description: 'Small things, noticed.', category: 'Lifestyle', coverId: 29 },
  { id: 'remembered', title: 'Remembered', description: 'The ones we tell stories about.', category: 'Memories', coverId: 37 },
];

export const albumPhotos = (album) =>
  album.ids
    ? album.ids.map((id) => photos.find((p) => p.id === id)).filter(Boolean)
    : photos.filter((p) => p.category === album.category);
