import { useCallback, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AudioProvider } from './context/AudioContext.jsx';
import Preloader from './components/Preloader.jsx';
import Backdrop from './components/Backdrop.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Gallery from './components/Gallery.jsx';
import Lightbox from './components/Lightbox.jsx';
import AlbumSection from './components/AlbumSection.jsx';
import MusicPlayer from './components/MusicPlayer.jsx';
import MiniPlayer from './components/MiniPlayer.jsx';
import About from './components/About.jsx';
import Footer from './components/Footer.jsx';
import { photos } from './data/photos.js';
import { scrollToId } from './utils.js';

export default function App() {
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState({ type: 'category', value: 'All' });
  const [viewer, setViewer] = useState(null); // { list, index }

  const openViewer = useCallback((list, index) => setViewer({ list, index }), []);
  const closeViewer = useCallback(() => setViewer(null), []);
  const openAlbum = useCallback((id) => {
    setFilter({ type: 'album', value: id });
    scrollToId('gallery');
  }, []);
  const done = useCallback(() => setReady(true), []);

  return (
    <ThemeProvider>
      <AudioProvider>
        {!ready && <Preloader onDone={done} />}
        <Backdrop />
        <div className={ready ? 'site is-ready' : 'site'} inert={!ready || viewer !== null}>
          <Navbar />
          <main>
            <Hero onOpen={openViewer} allPhotos={photos} />
            <Gallery filter={filter} setFilter={setFilter} onOpen={openViewer} />
            <AlbumSection onOpenAlbum={openAlbum} />
            <MusicPlayer />
            <About />
          </main>
          <Footer />
          <MiniPlayer />
        </div>
        {viewer && <Lightbox list={viewer.list} start={viewer.index} onClose={closeViewer} />}
      </AudioProvider>
    </ThemeProvider>
  );
}
