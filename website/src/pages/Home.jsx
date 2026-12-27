import { useEffect, useRef, useState } from 'react';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import { REPO_URL } from '../site.js';
import { GetWindows, Pill, FillText, StickyDownload } from '../components/ui.jsx';
import { GitHub, ArrowUpRight, ChevronDown, ChevronUp } from '../components/icons.jsx';
import { useRevealAll, useScrollFrame, clamp01, viewH, hasInteracted } from '../components/hooks.js';
import { HeroChat, FitBox, GlobeCanvas, StageAutoAnswer, StageNotes, StageStealth, StageProfile, CallScenes } from './homeDemos.jsx';
import { STATS_LEFT, STATS_RIGHT, LOGOS, COMPAT, FEATURES_NAV, MODES, REVIEWS, FAQ } from './homeData.js';
import '../styles/home.css';

/* ================= Hero ================= */
function Mountains() {
  return (
    <svg className="hero-peaks" viewBox="0 0 1981 794" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="pk-back" x1="0" y1="0.35" x2="0" y2="1">
          <stop offset="0" stopColor="#9b80ee" />
          <stop offset="0.45" stopColor="#c3b0f6" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id="pk-front" x1="0" y1="0.3" x2="0" y2="1">
          <stop offset="0" stopColor="#7a58e2" />
          <stop offset="0.3" stopColor="#9878ec" />
          <stop offset="0.6" stopColor="#c6b3f6" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id="pk-snow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id="pk-blur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <path
        className="pk-back"
        d="M0 410 C70 380 150 350 230 338 C262 332 286 330 300 342 C350 372 420 392 520 418 C600 438 660 452 720 456 L900 470 L900 794 H0Z"
        fill="url(#pk-back)"
      />
      <path d="M210 345 C240 352 262 372 300 380 C330 400 380 410 430 420 C370 400 330 386 300 362Z" fill="url(#pk-snow)" opacity="0.6" />
      <path
        className="pk-front"
        d="M820 470 C880 440 930 420 980 392 C1040 360 1090 320 1140 290 C1170 270 1195 258 1212 250 C1222 246 1232 250 1240 258 C1260 276 1290 290 1330 304 C1420 336 1520 360 1640 394 C1760 426 1870 452 1981 470 V794 H780Z"
        fill="url(#pk-front)"
        filter="url(#pk-blur)"
      />
      <path d="M1212 252 C1190 300 1150 340 1090 380 C1160 362 1200 330 1228 290Z" fill="url(#pk-snow)" opacity="0.75" />
      <path d="M1242 262 C1290 310 1370 340 1470 372 C1400 344 1330 316 1272 280Z" fill="url(#pk-snow)" opacity="0.6" />
      <path d="M1330 330 C1400 380 1500 400 1620 430 C1540 400 1450 380 1380 340Z" fill="url(#pk-snow)" opacity="0.45" />
      <path d="M1020 380 C1000 420 960 450 900 480 C980 462 1030 430 1060 396Z" fill="url(#pk-snow)" opacity="0.5" />
    </svg>
  );
}

function HeroBackdrop({ fade }) {
  return (
    <div className="hero-bg" aria-hidden="true">
      <div className="hero-bg-sticky">
        <div className="hero-blobs">
          <i className="b1" />
          <i className="b2" />
          <i className="b3" />
        </div>
        <div className="hero-sheen" />
        <div className="hero-peaks-wrap" style={{ transform: `translateY(${fade * -40}px) scale(${1 + fade * 0.04})` }}>
          <Mountains />
        </div>
        <div className="hero-clouds">
          <i className="c1" />
          <i className="c2" />
          <i className="c3" />
          <i className="c4" />
          <i className="c5" />
          <i className="c6" />
          <i className="c7" />
          <i className="c8" />
          <i className="c9" />
          <i className="c10" />
        </div>
        <div className="hero-mist" />
      </div>
      <div className="hero-bottom-fade" />
    </div>
  );
}

function Hero() {
  const [p, setP] = useState(0);
  useScrollFrame(() => {
    const vh = viewH();
    setP(hasInteracted() ? clamp01(window.scrollY / (vh * 0.85)) : 0);
  });
  const rise = clamp01(p * 1.15);
  const fill = clamp01((p - 0.35) / 0.6);
  return (
    <section className="hero">
      <HeroBackdrop fade={p} />
      <div className="hero-main" style={{ opacity: clamp01(1 - p * 1.4) }}>
        <div className="hero-grid">
          <div className="hero-copy">
            <h1 className="hero-h1">
              <span className="hero-in hl-1" style={{ '--i': 0 }}>
                The Intelligent
              </span>
              <span className="hero-in hl-2" style={{ '--i': 1 }}>
                AI for Meetings
              </span>
            </h1>
            <p className="hero-in hero-sub" style={{ '--i': 2 }}>
              MocoCue writes your meeting notes and suggests answers in real time, <span>all while staying undetectable</span>
            </p>
            <div className="hero-in hero-ctas" style={{ '--i': 3 }}>
              <GetWindows id="hero-download" />
              <Pill
                href={REPO_URL}
                tone="paper"
                className="hero-cta"
                icon={<GitHub size={18} />}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View on GitHub"
              >
                View on GitHub
              </Pill>
            </div>
            <div className="hero-highlights" role="list" aria-label="Product highlights" />
          </div>
          <div className="hero-in hero-ov" style={{ '--i': 2 }}>
            <FitBox width={570} className="hero-fit">
              <div className="hero-ov-frame">
                <HeroOverlay />
              </div>
            </FitBox>
          </div>
        </div>
      </div>
      <div className="hero-spacer" aria-hidden="true" />
      <div className="hero-about">
        <div className="hero-about-frame">
          <div className="hero-about-rise" style={{ opacity: rise, transform: `translateY(${(1 - rise) * 55}vh)` }}>
            <p className="ha-label">About MocoCue</p>
            <FillText
              className="ha-title"
              text="Your intelligent copilot for meetings, interviews, and conversations."
              progress={fill}
              breaks={[2, 5]}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroOverlay() {
  return (
    <div className="hero-overlay">
      <div className="ov">
        <div className="ov-toggle">
          <span className="ov-icon">
            <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
              <circle cx="14" cy="14" r="12.3" fill="none" stroke="#B0ABBB" strokeWidth="2.6" />
              <path d="M8.6 19.5V9.2l5.4 6.2 5.4-6.2v10.3" fill="none" stroke="#B0ABBB" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          </span>
          <span className="ov-chip">
            <ChevronUp size={10} sw={2.2} />
            <span>Hide</span>
          </span>
          <span className="ov-icon ov-stop">
            <i />
          </span>
        </div>
        <HeroShell />
      </div>
    </div>
  );
}

function HeroShell() {
  // Re-use the shared overlay shell bits, with the animated chat on top.
  return (
    <div className="ov-shell hero-shell">
      <HeroChat />
      <OverlayControls />
    </div>
  );
}

function OverlayControls() {
  const labels = ['What to answer?', 'Clarify', 'Recap', 'Follow Up Question', 'Answer'];
  const icons = [
    <path key="a" d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />,
    <path key="b" d="M4 5h16v11H9l-5 4z" />,
    <path key="c" d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4" />,
    <g key="d">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.1-2.5 3.6M12 17h.01" />
    </g>,
    <g key="e">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </g>,
  ];
  return (
    <>
      <div className="ov-actions ov-actions-start">
        {labels.map((l, i) => (
          <span key={l} className="lg lg-paper lg-sm ov-btn">
            <span className="lg-content">
              <span className="lg-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {icons[i]}
                </svg>
              </span>
              <span className="lg-label">{l}</span>
            </span>
          </span>
        ))}
      </div>
      <div className="ov-foot">
        <div className="ov-input">Ask anything — MocoCue knows your resume and this company...</div>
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
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12h16M14 6l6 6-6 6" />
              </svg>
            </span>
          </span>
        </div>
      </div>
    </>
  );
}

/* ================= Logos ================= */
function LogoMark({ name, i }) {
  const shapes = [
    <circle key="s" cx="9" cy="9" r="7" />,
    <rect key="s" x="2" y="2" width="14" height="14" rx="3" />,
    <path key="s" d="M9 1 17 16H1z" />,
    <path key="s" d="M2 2h6v6H2zM10 2h6v6h-6zM2 10h6v6H2zM10 10h6v6h-6z" />,
    <path key="s" d="M9 1a8 8 0 1 0 8 8H9z" />,
  ];
  return (
    <li className="logo-item">
      <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
        {shapes[i % shapes.length]}
      </svg>
      <span style={{ fontWeight: i % 3 === 0 ? 700 : i % 3 === 1 ? 500 : 600, letterSpacing: i % 2 ? '-0.04em' : '0.01em' }}>{name}</span>
    </li>
  );
}

function LogoStrip() {
  return (
    <section className="logos" aria-label="Used by candidates interviewing at">
      <p className="logos-label">Used by candidates interviewing at</p>
      <div className="marquee logos-track">
        <div className="marquee-row">
          {[0, 1].map((k) => (
            <ul key={k} className="logos-row" aria-hidden={k === 1}>
              {LOGOS.map((n, i) => (
                <LogoMark key={n} name={n} i={i} />
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= Stats ================= */
function StatCell({ s }) {
  return (
    <div className="stat-cell">
      <p className="stat-num">
        {s.plus && <span className="stat-plus">+</span>}
        {s.value}
        {s.suffix && <span className="stat-suf">{s.suffix}</span>}
      </p>
      <p className="stat-label">{s.label}</p>
    </div>
  );
}

function Stats() {
  const ref = useRef(null);
  const [shift, setShift] = useState(1);
  useScrollFrame(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = viewH();
    setShift(hasInteracted() ? 1 - clamp01((vh - r.top) / (vh + r.height)) : 1);
  });
  return (
    <section className="stats" ref={ref}>
      <div className="stats-grid">
        <div>
          <div className="stats-copy">
            <p className="stats-text">
              Since its 2026 launch, MocoCue
              <br className="br375" />
              has become the AI
              <br className="br375" />
              copilot people open during
              <br className="br375" />
              meetings, interviews and calls.
              <br className="br375" />
              It runs on your computer
              <br className="br375" />
              and answers as they talk.
            </p>
            <a href="/meeting-assistant/" className="stats-link">
              <span className="ul-anim">See how it works</span>
              <ArrowUpRight size={11} sw={1.6} />
            </a>
          </div>
        </div>
        <div className="stats-cols">
          <div className="stats-col">
            {STATS_LEFT.map((s) => (
              <StatCell key={s.label} s={s} />
            ))}
          </div>
          <div className="stats-col stats-col-fast" style={{ '--shift': shift }}>
            {STATS_RIGHT.map((s) => (
              <StatCell key={s.label} s={s} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= Globe ================= */
function GlobeSection() {
  return (
    <section className="globe-sec">
      <p className="globe-label">Active users in the last 24 hours</p>
      <FillText
        className="globe-title"
        text="Every day, people all over the world use MocoCue in their meetings, interviews and conversations"
        breaks={[6, 11]}
        start={0.9}
        span={0.5}
      />
      <div className="globe-clip">
        <div className="globe-box">
          <div className="globe-sq">
            <div className="globe-mask">
              <div className="globe-sphere">
                <div className="globe-halo" />
                <div className="globe-body" />
                <GlobeCanvas />
                <div className="globe-light" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="globe-fade" aria-hidden="true" />
    </section>
  );
}

/* ================= Inside every call ================= */
function InsideCall() {
  const ref = useRef(null);
  const [p, setP] = useState(0);
  const [on, setOn] = useState(false);
  useScrollFrame(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = viewH();
    const total = Math.max(1, r.height - vh);
    setP(clamp01(-r.top / total));
    const sticky = r.height > vh * 2;
    setOn(hasInteracted() && (sticky ? -r.top / total > 0.02 : r.top < vh * 0.35));
  });
  return (
    <section className="inside" ref={ref}>
      <div className="inside-frame">
        <div className="inside-head">
          <p className="inside-label">Inside every call</p>
          <FillText
            className="inside-title"
            text="In each one, it hears the question, knows your story, and has your answer ready"
            start={0.95}
            span={0.45}
          />
        </div>
        <div className="inside-stage" style={{ '--on': on ? 1 : 0 }}>
          <CallScenes progress={p} />
        </div>
        <div className="inside-shadow" aria-hidden="true" />
      </div>
    </section>
  );
}

/* ================= Compatible tools ================= */
function AppGlyph({ kind }) {
  switch (kind) {
    case 'zoom':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#cfdcff" />
          <path d="M7 8.5h6.5a1.5 1.5 0 0 1 1.5 1.5v5.5H8.5A1.5 1.5 0 0 1 7 14zM15.5 11l3-2v6l-3-2z" fill="#fff" />
        </svg>
      );
    case 'slack':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="9.5" y="2" width="3.4" height="9" rx="1.7" fill="#36c5f0" />
          <rect x="13" y="9.5" width="9" height="3.4" rx="1.7" fill="#2eb67d" />
          <rect x="11.1" y="13" width="3.4" height="9" rx="1.7" fill="#ecb22e" />
          <rect x="2" y="11.1" width="9" height="3.4" rx="1.7" fill="#e01e5a" />
        </svg>
      );
    case 'webex':
      return (
        <svg width="24" height="22" viewBox="0 0 26 24" aria-hidden="true">
          <path d="M2 7c2 0 3 2 4.5 6S9 18 11 18s3-3 4.5-6S18 7 20 7s4 3 4 6" fill="none" stroke="#111" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'teams':
      return (
        <svg width="24" height="22" viewBox="0 0 26 24" aria-hidden="true">
          <circle cx="19" cy="6" r="3" fill="#7b83eb" />
          <rect x="15" y="10" width="9" height="9" rx="3" fill="#7b83eb" />
          <rect x="4" y="5" width="14" height="15" rx="2.5" fill="#5059c9" />
          <path d="M8 9h6M11 9v8" stroke="#fff" strokeWidth="2" />
        </svg>
      );
    case 'meet':
      return (
        <svg width="24" height="22" viewBox="0 0 26 24" aria-hidden="true">
          <rect x="2" y="6" width="15" height="12" rx="2" fill="#fbbc04" />
          <path d="M17 10.5 23 6v12l-6-4.5z" fill="#f29900" />
          <rect x="2" y="13" width="7" height="5" rx="1" fill="#fdd663" />
        </svg>
      );
    default:
      return (
        <svg width="24" height="22" viewBox="0 0 26 24" aria-hidden="true">
          <path d="M5 6c3-1.5 5-1.8 8-1.8S18 4.5 21 6c1.8 3 2.6 6.5 2.3 11-2 1.6-4 2.4-5.5 2.8l-1.3-2.1c-2 .6-5 .6-7 0l-1.3 2.1C6.7 19.4 4.7 18.6 2.7 17 2.4 12.5 3.2 9 5 6z" fill="#5865f2" />
          <circle cx="9.5" cy="12" r="1.8" fill="#fff" />
          <circle cx="16.5" cy="12" r="1.8" fill="#fff" />
        </svg>
      );
  }
}

function CompatStrip() {
  return (
    <section className="compat">
      <p className="compat-label">Compatible with every tool</p>
      <div className="marquee compat-track">
        <div className="marquee-row">
          {[0, 1].map((k) => (
            <ul key={k} className="compat-row" aria-hidden={k === 1}>
              {COMPAT.map(([n, kind]) => (
                <li key={n}>
                  <AppGlyph kind={kind} />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= Features ================= */
function SplitWords({ text, className, style }) {
  return (
    <span className={`block ${className || ''}`} style={style}>
      {text.split(' ').map((w, i) => (
        <span key={i}>
          <span className="sw-clip">
            <span className="sw-word">{w}</span>
          </span>
          {i < text.split(' ').length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}

const FEATURE_CARDS = [
  {
    id: 'feature-interface',
    title: 'Answers the moment they finish asking',
    text: 'Auto Answer listens along and notices when a question is finished. Your answer starts on its own, with no key to press, in an overlay only you can see.',
    Stage: StageAutoAnswer,
    side: 'left',
    nowrap: true,
  },
  {
    id: 'feature-notes',
    title: 'The whole call, distilled',
    text: 'A summary, the full transcript and action items as soon as the call ends, saved on your own computer.',
    Stage: StageNotes,
    side: 'right',
  },
  {
    id: 'feature-stealth',
    title: 'Stealth mode, built in',
    text: 'The overlay stays out of screen shares and recordings, and off your Dock and taskbar. No bot ever joins your meeting.',
    Stage: StageStealth,
    side: 'left',
  },
  {
    id: 'feature-profile-intelligence',
    title: 'Know the role before they ask',
    text: 'Add your resume and the job description. MocoCue matches your experience to the role and prepares your answers.',
    Stage: StageProfile,
    side: 'right',
  },
];

function Features() {
  const [active, setActive] = useState(0);
  const [lineP, setLineP] = useState(0);
  const listRef = useRef(null);
  useScrollFrame(() => {
    const vh = window.innerHeight || 900;
    let a = 0;
    FEATURE_CARDS.forEach((c, i) => {
      const el = document.getElementById(c.id);
      if (el && el.getBoundingClientRect().top < vh * 0.55) a = i;
    });
    setActive(a);
    const first = document.getElementById(FEATURE_CARDS[0].id);
    const last = document.getElementById(FEATURE_CARDS[3].id);
    if (first && last) {
      const t = first.getBoundingClientRect().top;
      const b = last.getBoundingClientRect().bottom;
      setLineP(clamp01((vh * 0.5 - t) / Math.max(1, b - t)));
    }
  });
  return (
    <section id="features" className="features">
      <div className="features-bg" aria-hidden="true">
        <i className="fb1" />
        <i className="fb2" />
        <i className="fb3" />
      </div>
      <div className="wrap-1440">
        <header className="features-head">
          <h2 className="features-title">
            <SplitWords text="Four ways we make" />
            <SplitWords text="your meetings better" style={{ color: 'var(--muted)' }} />
          </h2>
        </header>
        <div className="features-grid">
          <nav aria-label="Features" className="features-nav">
            <div className="fn-sticky">
              <div className="fn-inner" ref={listRef}>
                <span className="fn-line" />
                <span className="fn-line fn-line-on" style={{ transform: `scaleY(${lineP})` }} />
                <ul>
                  {FEATURES_NAV.map((n, i) => (
                    <li key={n} className={i <= active ? 'seen' : ''}>
                      <span className={`fn-dot ${i === active ? 'on' : ''}`} />
                      <button
                        type="button"
                        aria-current={i === active ? 'true' : undefined}
                        className={i === active ? 'on' : ''}
                        onClick={() => document.getElementById(FEATURE_CARDS[i].id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                      >
                        <span className="fn-num">{String(i + 1).padStart(2, '0')}</span>
                        <span className="fn-name">{n}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </nav>
          <div className="features-list">
            {FEATURE_CARDS.map((c, i) => (
              <div key={c.id} id={c.id} className={`fcard-wrap fcard-${c.side}`}>
                <div className="fcard-glow" aria-hidden="true" />
                <span className={`fcard-num fcard-num-${c.side} ${i < 2 ? '' : 'reveal'}`} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className={`fcard ${i < 2 ? '' : 'reveal'}`}>
                  <div className="fcard-inner">
                    <div className="fcard-blob" aria-hidden="true" />
                    <div className="fcard-head">
                      <h3 className={c.nowrap ? 'nowrap' : ''}>{c.title}</h3>
                      <p>{c.text}</p>
                    </div>
                    <div className="fcard-stage">
                      <FitBox width={574} className="stage-fit">
                        <c.Stage />
                      </FitBox>
                    </div>
                  </div>
                </div>
                <span className="sr-only">
                  {String(i + 1).padStart(2, '0')}. {FEATURES_NAV[i]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= Modes ================= */
function Modes() {
  const [sel, setSel] = useState(1);
  const m = MODES[sel];
  return (
    <section className="modes">
      <div className="wrap-1440">
        <div className="modes-head reveal">
          <h2 className="modes-title">
            <span>Nine modes.</span>
            <span className="muted-line">One AI that listens.</span>
          </h2>
          <p className="modes-sub">Switch between expert personas made for every kind of conversation.</p>
        </div>
        <div className="modes-tabs reveal" role="tablist" aria-label="Modes">
          {MODES.map((mode, i) => (
            <button
              key={mode.name}
              type="button"
              role="tab"
              aria-selected={sel === i}
              aria-controls="mode-panel"
              className={`mode-tab ${sel === i ? 'on' : ''}`}
              onClick={() => setSel(i)}
            >
              <span className="mt-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="mt-name">{mode.name}</span>
            </button>
          ))}
        </div>
        <div className="mode-frame reveal">
          <div className="mode-card" id="mode-panel" role="tabpanel" tabIndex={0} key={sel}>
            <div className="mode-left">
              <p className="mode-tag">{m.tag}</p>
              <h3>{m.name}</h3>
              <ul>
                {m.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <p className="mode-note">Replaces the instructions outright, not a gentle hint.</p>
            </div>
            <div className="mode-right">
              <p className="mode-rt">
                <span>Real-time prompt</span>
                <i />
              </p>
              <p className="mode-prompt">{m.prompt}</p>
              <p className="mode-powered">Powered by MocoCue’s built-in {m.name} intelligence.</p>
            </div>
            <span className="mode-big" aria-hidden="true">
              {String(sel + 1).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= Reviews ================= */
function Reviews() {
  return (
    <section className="reviews">
      <div className="wrap-1440">
        <div className="reviews-in">
          <p className="reviews-label">In their words</p>
          <h2 className="reviews-title">
            What people wrote to us
            <br />
            <span>after using it.</span>
          </h2>
          <div className="reviews-list">
            {REVIEWS.map((r, i) => (
              <div key={i} className={`review ${i % 2 ? 'flip' : ''}`}>
                <FillText as="p" className="pull-big" text={r.big} start={0.85} span={0.45} />
                <div className="review-side">
                  <p className="pull-gist">{r.gist}</p>
                  <p className="review-text">{r.text}</p>
                  <p className="review-who">
                    <i />
                    {r.who}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="reviews-note">These reviews are samples. Replace them with quotes from your own users.</p>
        </div>
      </div>
    </section>
  );
}

/* ================= FAQ ================= */
function Faq() {
  const [open, setOpen] = useState(-1);
  const hoverable = useRef(false);
  const hoverAt = useRef(0);
  useEffect(() => {
    hoverable.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }, []);
  return (
    <section id="faq" className="faq">
      <div className="faq-bg" aria-hidden="true">
        <i className="q1" />
        <i className="q2" />
      </div>
      <div className="wrap-1440">
        <div className="faq-grid">
          <div className="faq-side reveal">
            <h2>Frequently asked questions</h2>
            <p className="faq-hint">Hover a question, or tap it, to read the answer.</p>
            <p className="faq-meta">Free for personal use · Source-available · macOS &amp; Windows</p>
          </div>
          <ul className="faq-list" onPointerLeave={() => hoverable.current && setOpen(-1)}>
            {FAQ.map(([q, a], i) => (
              <li key={q} className="reveal-x" style={{ '--d': `${i * 50}ms` }}>
                <button
                  type="button"
                  id={`faq-q-${i}`}
                  aria-expanded={open === i}
                  aria-controls={`faq-a-${i}`}
                  className={`faq-q ${open === i ? 'on' : ''}`}
                  onClick={() => setOpen((o) => (o === i && Date.now() - hoverAt.current > 700 ? -1 : i))}
                  onPointerEnter={() => {
                    if (!hoverable.current) return;
                    hoverAt.current = Date.now();
                    setOpen(i);
                  }}
                >
                  <span className="faq-n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="faq-t">{q}</span>
                  <span className="faq-ic" aria-hidden="true">
                    <ChevronDown size={14} sw={1.8} />
                  </span>
                </button>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className={`faq-a ${open === i ? 'open' : ''}`}>
                  <div className="faq-a-inner">
                    <p>{a}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  useRevealAll();
  return (
    <div className="page home">
      <Nav />
      <main>
        <Hero />
        <LogoStrip />
        <Stats />
        <GlobeSection />
        <InsideCall />
        <CompatStrip />
        <Features />
        <Modes />
        <Reviews />
        <Faq />
        <Footer />
      </main>
      <StickyDownload />
    </div>
  );
}
