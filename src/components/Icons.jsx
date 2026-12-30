const make = (body, filled) =>
  function Icon({ size = 20 }) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {body}
      </svg>
    );
  };

export const Play = make(<path d="M8 5.5v13l11-6.5z" />, true);
export const Pause = make(<path d="M7 5h3.5v14H7zM13.500 5H17v14h-3.500z" />, true);
export const Next = make(<><path d="M5 6v12l9-6z" /><path d="M18 6v12" /></>, true);
export const Prev = make(<><path d="M19 6v12l-9-6z" /><path d="M6 6v12" /></>, true);
export const Shuffle = make(<path d="M16 4h4v4M4 19 20 4M16 20h4v-4M4 5l5 5M14.500 14.500 20 20" />);
export const Repeat = make(<path d="m17 3 3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4" />);
export const Volume = make(<path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19.500 6a9 9 0 0 1 0 12" />);
export const Sun = make(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400" /></>);
export const Moon = make(<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z" />);
export const Close = make(<path d="M6 6l12 12M18 6 6 18" />);
export const Menu = make(<path d="M4 8h16M4 16h16" />);
export const Left = make(<path d="m15 5-7 7 7 7" />);
export const Right = make(<path d="m9 5 7 7-7 7" />);
export const Arrow = make(<path d="M5 12h14M13 6l6 6-6 6" />);
export const Expand = make(<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />);
export const Eye = make(<><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" /><circle cx="12" cy="12" r="3" /></>);
