import { useEffect, useRef, useState } from 'react';
import { Windows, Apple, Download, MocoMark, ChevronUp, ChevronDown, Pencil, Message, Refresh, Help, Mic, ArrowRight } from './icons.jsx';

export function detectPlatform() {
  if (typeof navigator === 'undefined') return 'windows';
  return /Mac/i.test(navigator.platform || navigator.userAgent) && !/Win/i.test(navigator.userAgent) ? 'mac' : 'windows';
}
import { useScrollFrame, clamp01, viewH, hasInteracted } from './hooks.js';

/** The rounded "liquid glass" pill button used across the site. */
export function Pill({ as = 'a', tone = 'lav', size = 'md', className = '', icon, children, ...rest }) {
  const Tag = as;
  return (
    <Tag className={`lg ${tone === 'lav' ? 'lg-lav' : 'lg-paper'} lg-${size} ${className}`} {...rest}>
      <span className="lg-content">
        {icon && <span className="lg-icon">{icon}</span>}
        <span className="lg-label">{children}</span>
      </span>
    </Tag>
  );
}

export function GetWindows({ className = 'hero-cta', id }) {
  const mac = detectPlatform() === 'mac';
  const label = mac ? 'Get for macOS' : 'Get for Windows';
  return (
    <Pill
      href={`/download?os=${mac ? 'mac' : 'windows'}`}
      id={id}
      className={className}
      icon={mac ? <Apple size={15} /> : <Windows size={14} />}
      aria-label={label}
    >
      {label}
    </Pill>
  );
}

/** Words whose letters fill in from faint to dark as the block scrolls up the screen. */
export function FillText({ text, as = 'h2', className = '', style, start = 0.92, span = 0.55, breaks = [], progress }) {
  const ref = useRef(null);
  const [own, setN] = useState(0);
  const total = text.replace(/\s/g, '').length;
  const n = progress === undefined ? own : Math.round(progress * total);
  useScrollFrame(() => {
    const el = ref.current;
    if (!el || progress !== undefined) return;
    if (!hasInteracted()) {
      setN(0);
      return;
    }
    const r = el.getBoundingClientRect();
    const vh = viewH();
    const p = clamp01((vh * start - r.top) / (vh * span));
    setN(Math.round(p * total));
  });
  const Tag = as;
  let k = 0;
  const words = text.split(' ');
  return (
    <Tag ref={ref} className={className} style={style} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} aria-hidden="true">
          <span className="fill-word">
            {Array.from(w).map((ch, ci) => {
              const on = k++ < n;
              return (
                <span key={ci} className={`fill-ch ${on ? 'on' : ''}`}>
                  {ch}
                </span>
              );
            })}
          </span>
          {wi < words.length - 1 ? ' ' : ''}
          {breaks.includes(wi) && <br className="fill-br" />}
        </span>
      ))}
    </Tag>
  );
}

const ACTIONS = [
  ['What to answer?', <Pencil key="i" />],
  ['Clarify', <Message key="i" />],
  ['Recap', <Refresh key="i" />],
  ['Follow Up Question', <Help key="i" />],
  ['Answer', <Mic key="i" />],
];

/** The floating assistant window (toggle bar + glass shell) shown in several demos. */
export function Overlay({ children, className = '', actionsAlign = 'start', tint = 'strong', compact = false }) {
  return (
    <div className={`ov ${compact ? 'ov-compact' : ''} ov-tint-${tint} ${className}`}>
      <div className="ov-toggle">
        <span className="ov-icon">
          <MocoMark size={compact ? 24 : 28} />
        </span>
        <span className="ov-chip">
          <ChevronUp size={10} sw={2.2} />
          <span>Hide</span>
        </span>
        <span className="ov-icon ov-stop">
          <i />
        </span>
      </div>
      <div className="ov-shell">
        {children}
        <div className={`ov-actions ov-actions-${actionsAlign}`}>
          {ACTIONS.map(([label, icon]) => (
            <span key={label} className="lg lg-paper lg-sm ov-btn">
              <span className="lg-content">
                <span className="lg-icon">{icon}</span>
                <span className="lg-label">{label}</span>
              </span>
            </span>
          ))}
        </div>
        <div className="ov-foot">
          <div className="ov-input">Ask anything about this call...</div>
          <div className="ov-bottom">
            <span className="lg lg-paper lg-sm ov-model">
              <span className="lg-content">
                <span className="lg-label">
                  MocoCue AI <ChevronDown size={8} />
                </span>
              </span>
            </span>
            <span className="lg lg-lav lg-sm ov-send" aria-label="Send">
              <span className="lg-content">
                <ArrowRight size={10} sw={2.6} />
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Floating download button that appears once the page's main button has scrolled away. */
export function StickyDownload() {
  const [shown, setShown] = useState(false);
  const mac = detectPlatform() === 'mac';
  const label = mac ? 'Get for macOS' : 'Get for Windows';
  useScrollFrame(() => {
    const hero = document.getElementById('hero-download');
    if (hero) {
      const r = hero.getBoundingClientRect();
      setShown(r.bottom < 0);
    } else {
      setShown(window.scrollY > 420);
    }
  });
  return (
    <div className="sticky-download" data-shown={shown}>
      <Pill
        href={`/download?os=${mac ? 'mac' : 'windows'}`}
        icon={mac ? <Apple size={15} /> : <Windows size={14} />}
        aria-label={label}
        tabIndex={shown ? 0 : -1}
      >
        {label}
      </Pill>
    </div>
  );
}

export function DownloadPill({ label = 'Download MocoCue', className = 'footer-cta', href = '/download' }) {
  return (
    <Pill href={href} className={className} icon={<Download size={15} />}>
      {label}
    </Pill>
  );
}

/** Mounts a callback once the element has been seen (used for demos that start on view). */
export function useSeen(ref, threshold = 0.3) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen, threshold]);
  return seen;
}
