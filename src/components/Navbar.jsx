import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ThemeToggle from './ThemeToggle.jsx';
import { Menu, Close } from './Icons.jsx';
import { site } from '../data/site.js';
import { scrollToId } from '../utils.js';

const links = ['home', 'gallery', 'albums', 'music', 'about'];
const label = (id) => id[0].toUpperCase() + id.slice(1);

export default function Navbar() {
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [pill, setPill] = useState({ x: 0, w: 0 });
  const listRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      let current = 'home';
      for (const id of links) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) current = id;
      }
      setActive(current);
    };
    const onScroll = () => (frame ||= requestAnimationFrame(update));
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    const place = () => {
      const el = listRef.current?.querySelector(`[data-id="${active}"]`);
      if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    place();
    document.fonts?.ready.then(place);
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };
  const items = links.map((id) => (
    <a key={id} data-id={id} href={`#${id}`} className={active === id ? 'active' : ''} aria-current={active === id ? 'location' : undefined} onClick={(e) => go(e, id)}>
      {label(id)}
    </a>
  ));

  return (
    <header className={`nav ${scrolled || open ? 'scrolled' : ''}`}>
      <div className="nav-bar glass">
        <a href="#home" className="brand" onClick={(e) => go(e, 'home')}>
          <span className="brand-drop" aria-hidden="true" />
          {site.name}
        </a>
        <nav className="nav-links" ref={listRef} aria-label="Main">
          <span className="nav-pill" style={{ width: pill.w, transform: `translateX(${pill.x}px)` }} aria-hidden="true" />
          {items}
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <button type="button" className="icon-btn nav-menu-btn" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </div>
      {open && <nav className="nav-sheet glass" aria-label="Mobile">{items}</nav>}
    </header>
  );
}
