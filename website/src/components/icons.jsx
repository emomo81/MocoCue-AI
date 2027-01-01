// Small inline icons (drawn for this site; stroke icons use currentColor).
const S = ({ size = 16, children, sw = 2, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={sw}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
);

export const Windows = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M2 4.6 10 3.5v7.7H2zM11 3.4 22 2v9.2H11zM2 12.2h8v7.7l-8-1.1zM11 12.2h11V22l-11-1.5z" />
  </svg>
);

export const Apple = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 4.9c.7-.9 1.2-2.1 1.1-3.3-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.2 1.1.1 2.3-.6 3-1.5z" />
  </svg>
);

export const GitHub = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.4-3.5-1.4-.5-1.2-1.2-1.5-1.2-1.5-.9-.6.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.1 3.1.9.1-.7.4-1.1.6-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.9 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.3 0c2-1.4 2.9-1.1 2.9-1.1.6 1.5.2 2.6.1 2.9.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z" />
  </svg>
);

export const Globe = ({ size = 13 }) => (
  <S size={size} sw={1.9}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M2.5 12h19M12 2.5c2.6 2.6 3.9 5.8 3.9 9.5s-1.3 6.9-3.9 9.5c-2.6-2.6-3.9-5.8-3.9-9.5S9.4 5.1 12 2.5z" />
  </S>
);

export const ChevronDown = ({ size = 10, sw = 2.4 }) => (
  <S size={size} sw={sw}>
    <path d="m6 9 6 6 6-6" />
  </S>
);
export const ChevronUp = ({ size = 10, sw = 2.4 }) => (
  <S size={size} sw={sw}>
    <path d="m6 15 6-6 6 6" />
  </S>
);
export const ChevronLeft = ({ size = 14 }) => (
  <S size={size}>
    <path d="m15 6-6 6 6 6" />
  </S>
);
export const ChevronRight = ({ size = 14 }) => (
  <S size={size}>
    <path d="m9 6 6 6-6 6" />
  </S>
);
export const ArrowRight = ({ size = 14, sw = 2 }) => (
  <S size={size} sw={sw}>
    <path d="M4 12h16M14 6l6 6-6 6" />
  </S>
);
export const ArrowUpRight = ({ size = 12, sw = 2 }) => (
  <S size={size} sw={sw}>
    <path d="M7 17 17 7M8 7h9v9" />
  </S>
);
export const ArrowUp = ({ size = 12, sw = 2.2 }) => (
  <S size={size} sw={sw}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </S>
);
export const Download = ({ size = 15 }) => (
  <S size={size} sw={2.1}>
    <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />
  </S>
);
export const Pencil = ({ size = 11 }) => (
  <S size={size} sw={2}>
    <path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />
  </S>
);
export const Message = ({ size = 11 }) => (
  <S size={size} sw={2}>
    <path d="M4 5h16v11H9l-5 4z" />
  </S>
);
export const Refresh = ({ size = 11 }) => (
  <S size={size} sw={2}>
    <path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4" />
  </S>
);
export const Help = ({ size = 11 }) => (
  <S size={size} sw={2}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.1-2.5 3.6M12 17h.01" />
  </S>
);
export const Mic = ({ size = 11 }) => (
  <S size={size} sw={2}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </S>
);
export const Copy = ({ size = 10 }) => (
  <S size={size} sw={2}>
    <rect x="8" y="8" width="12" height="12" rx="2" />
    <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
  </S>
);
export const Menu = ({ size = 20 }) => (
  <S size={size} sw={2}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </S>
);
export const Close = ({ size = 20 }) => (
  <S size={size} sw={2}>
    <path d="M6 6l12 12M18 6 6 18" />
  </S>
);
export const Check = ({ size = 12, sw = 2.2 }) => (
  <S size={size} sw={sw}>
    <path d="m5 12 5 5 9-10" />
  </S>
);
export const Search = ({ size = 14 }) => (
  <S size={size} sw={2}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </S>
);
export const Plus = ({ size = 14 }) => (
  <S size={size} sw={1.8}>
    <path d="M12 5v14M5 12h14" />
  </S>
);
export const Shield = ({ size = 14 }) => (
  <S size={size} sw={1.8}>
    <path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" />
  </S>
);
export const Key = ({ size = 12 }) => (
  <S size={size} sw={2}>
    <circle cx="8" cy="15" r="4" />
    <path d="m11 12 9-9M17 6l2 2" />
  </S>
);

/* MocoCue mark: an "M" in a soft circle, used inside the overlay demo. */
export const MocoMark = ({ size = 28, color = '#a5afbd' }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
    <circle cx="14" cy="14" r="12.3" fill="none" stroke={color} strokeWidth="2.6" />
    <path d="M8.6 19.5V9.2l5.4 6.2 5.4-6.2v10.3" fill="none" stroke={color} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);
