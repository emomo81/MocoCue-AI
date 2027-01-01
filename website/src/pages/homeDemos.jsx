import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Overlay } from '../components/ui.jsx';
import { Copy, ArrowUpRight } from '../components/icons.jsx';
import { HERO_SCRIPT } from './homeData.js';

/* ---------- Hero: the overlay types out questions and answers in a loop ---------- */
export function HeroChat() {
  const [items, setItems] = useState([{ q: HERO_SCRIPT[0].q, a: '', thinking: true }]);
  useEffect(() => {
    let alive = true;
    let timer = 0;
    const wait = (ms) => new Promise((r) => (timer = setTimeout(r, ms)));
    const run = async () => {
      let i = 0;
      let first = true;
      while (alive) {
        const { q, a } = HERO_SCRIPT[i % HERO_SCRIPT.length];
        if (!first) {
          setItems((prev) => [...prev.slice(-1), { q, a: '', thinking: true }]);
        }
        first = false;
        await wait(1700);
        if (!alive) return;
        for (let c = 1; c <= a.length && alive; c += 2) {
          setItems((prev) => {
            const next = prev.slice();
            next[next.length - 1] = { q, a: a.slice(0, c), thinking: false, typing: true };
            return next;
          });
          await wait(22);
        }
        setItems((prev) => {
          const next = prev.slice();
          next[next.length - 1] = { q, a, thinking: false, typing: false };
          return next;
        });
        await wait(2600);
        i += 1;
      }
    };
    run();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="hero-chat">
      <div className="hero-chat-inner">
        {items.map((m, idx) => (
          <div key={`${m.q}-${idx}`} className="hero-msg">
            <div className="ov-q">
              <span className="lg lg-lav lg-sm">
                <span className="lg-content">
                  <span className="lg-label">{m.q}</span>
                </span>
              </span>
            </div>
            {m.thinking ? (
              <p className="ov-thinking">
                Thinking<span className="dots" />
              </p>
            ) : (
              <p className="ov-a">
                {m.a}
                {m.typing && <span className="ov-caret" />}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Scales a fixed-width child down to fit its box (keeps the overlay proportions on phones). */
export function FitBox({ width, className = '', children, max = 1 }) {
  const ref = useRef(null);
  const [fit, setFit] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setFit(Math.min(max, el.clientWidth / width));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, max]);
  // The scaling itself lives in CSS (per breakpoint); this only measures the fit factor.
  return (
    <div ref={ref} className={`fitbox ${className}`} style={{ '--fit': fit }}>
      <div className="fitbox-inner">{children}</div>
    </div>
  );
}

/* ---------- Globe: a slowly turning dotted sphere drawn on a canvas ---------- */
export function GlobeCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return undefined;
    const ctx = cv.getContext('2d');
    const N = 1400;
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      // keep a land-like subset: a cheap pseudo-noise mask
      const lon = Math.atan2(Math.sin(t) * r, Math.cos(t) * r);
      const lat = Math.asin(y);
      const land = Math.sin(lon * 2.1 + 0.8) * Math.cos(lat * 3.2) + Math.sin(lon * 4.3) * 0.35 + Math.cos(lat * 1.4 - 0.4) * 0.4;
      if (land > 0.18) pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
    }
    const hot = [120, 260, 380, 455, 610].map((k) => pts[k % pts.length]);
    let rot = 0.6;
    let raf = 0;
    let visible = false;
    const draw = () => {
      const w = cv.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(w * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(w * dpr);
      }
      const R = (cv.width / 2) * 0.94;
      const cx = cv.width / 2;
      const cy = cv.height / 2;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      const tilt = 0.32;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      for (const [x, y, z] of pts) {
        const x1 = x * cr - z * sr;
        const z1 = x * sr + z * cr;
        const y2 = y * ct - z1 * st;
        const z2 = y * st + z1 * ct;
        if (z2 < 0) continue;
        ctx.globalAlpha = 0.18 + z2 * 0.5;
        ctx.fillStyle = '#5c99ef';
        ctx.beginPath();
        ctx.arc(cx + x1 * R, cy - y2 * R, (1.1 + z2 * 1.3) * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const [x, y, z] of hot) {
        const x1 = x * cr - z * sr;
        const z1 = x * sr + z * cr;
        const y2 = y * ct - z1 * st;
        const z2 = y * st + z1 * ct;
        if (z2 < 0.1) continue;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#026bde';
        ctx.beginPath();
        ctx.arc(cx + x1 * R, cy - y2 * R, 3.2 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.18;
        ctx.beginPath();
        ctx.arc(cx + x1 * R, cy - y2 * R, 9 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const loop = () => {
      rot += 0.0016;
      draw();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    draw();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return <canvas ref={ref} className="globe-canvas" role="img" aria-label="A globe showing where MocoCue was used in the last 24 hours" />;
}

/* ---------- Feature stages ---------- */
export function StageAutoAnswer() {
  return (
    <div className="stage-pad">
      <Overlay actionsAlign="center" tint="soft">
        <div className="ov-transcript">
          <span>
            Okay, let’s move on. · A page that loaded fast last week<i className="ov-live" />
          </span>
        </div>
      </Overlay>
    </div>
  );
}

export function StageNotes() {
  const [tab, setTab] = useState('Summary');
  return (
    <div className="notes">
      <div className="notes-head">
        <p className="notes-date">Thursday, Mar 12</p>
        <h4 className="notes-title">Northwind Labs Partnership Call</h4>
        <div className="notes-bar">
          <div className="notes-tabs" role="tablist" aria-label="Meeting notes view">
            {['Summary', 'Transcript', 'Usage'].map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
          <span className="notes-copy">
            <Copy size={10} /> Copy
          </span>
        </div>
      </div>
      <div className="notes-body" tabIndex={0} role="region" aria-label="Meeting notes">
        {tab === 'Summary' && (
          <>
            <p className="nb-p">
              Partnership call with Northwind Labs’ operations team. Covered a 120-seat rollout, data staying in-region, and single sign-on before their
              September budget review.
            </p>
            <p className="nb-h">Action Items</p>
            <ul className="nb-ul">
              <li>Send the rollout plan and quote to Priya by Friday</li>
              <li>Share the security overview and data-location notes</li>
            </ul>
            <p className="nb-h">Key Points</p>
            <ul className="nb-ul">
              <li>Northwind has a $45k yearly budget and a renewal due in September.</li>
              <li>Main blockers are single sign-on and keeping data in-region.</li>
              <li>Priya in operations decides; the engineering lead is the champion.</li>
            </ul>
            <p className="nb-h">Follow-up email</p>
            <div className="nb-mail">
              <p className="nb-mail-row">
                <span>To:</span>Priya Nair, Tom Becker
              </p>
              <p className="nb-mail-row">
                <span>Subject:</span>
                <b>Northwind rollout plan and next steps</b>
                <em>
                  <Copy size={9} />
                  Copy
                </em>
              </p>
              <p className="nb-mail-body">
                Hi Priya,{'\n\n'}Thanks for the time today. As promised, the rollout plan and quote will be with you by Friday, together with our security
                overview.{'\n\n'}Best,{'\n'}Sam
              </p>
            </div>
          </>
        )}
        {tab === 'Transcript' && (
          <div className="nb-transcript">
            {[
              ['Priya', 'We need everyone on it before the September review.'],
              ['You', 'Understood. How many seats are we talking about?'],
              ['Priya', 'About a hundred and twenty, mostly operations.'],
              ['Tom', 'And sign-on has to go through our identity provider.'],
              ['You', 'That works. I will include it in the rollout plan.'],
            ].map(([who, line], i) => (
              <p key={i}>
                <b>{who}</b>
                {line}
              </p>
            ))}
          </div>
        )}
        {tab === 'Usage' && (
          <div className="nb-usage">
            <p>
              <span>Call length</span>
              <b>38 min</b>
            </p>
            <p>
              <span>Questions answered</span>
              <b>7</b>
            </p>
            <p>
              <span>Model</span>
              <b>Your own key</b>
            </p>
          </div>
        )}
      </div>
      <div className="notes-ask">
        <span>Ask about this meeting...</span>
        <i>
          <ArrowUpRight size={10} sw={2.4} />
        </i>
      </div>
    </div>
  );
}

const CODE = [
  [['c', '# 7. Build an LRU cache']],
  [['k', 'class '], ['n', 'LRUCache'], ['', ':']],
  [['k', '    def '], ['n', '__init__'], ['', '(self, capacity):']],
  [['', '        self.capacity = capacity']],
  [['', '        self.items = '], ['n', 'OrderedDict'], ['', '()']],
  [['', '']],
  [['k', '    def '], ['n', 'get'], ['', '(self, key):']],
  [['k', '        if '], ['', 'key not in self.items:']],
  [['k', '            return '], ['', '-1']],
  [['', '        self.items.'], ['n', 'move_to_end'], ['', '(key)']],
  [['k', '        return '], ['', 'self.items[key]']],
  [['', '']],
  [['k', '    def '], ['n', 'put'], ['', '(self, key, value):']],
  [['', '        self.items[key] = value']],
  [['', '        self.items.'], ['n', 'move_to_end'], ['', '(key)']],
  [['k', '        if '], ['', 'len(self.items) > self.capacity:']],
  [['', '            self.items.'], ['n', 'popitem'], ['', '(last=False)']],
];

function CodeLines() {
  return (
    <div className="code">
      {CODE.map((parts, i) => (
        <div key={i} className="code-line">
          <span className="code-n">{i + 1}</span>
          <span className="code-t">
            {parts.map(([cls, t], j) => (
              <span key={j} className={cls ? `ck-${cls}` : ''}>
                {t}
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

function MiniOverlay({ q, a }) {
  return (
    <Overlay compact actionsAlign="center" tint="strong">
      <div className="mini-qa">
        <div className="ov-q">
          <span className="lg lg-lav lg-sm">
            <span className="lg-content">
              <span className="lg-label">{q}</span>
            </span>
          </span>
        </div>
        <p className="ov-a">{a}</p>
      </div>
    </Overlay>
  );
}

export function StageStealth() {
  const [split, setSplit] = useState(54);
  const boxRef = useRef(null);
  const dragging = useRef(false);
  const move = (clientX) => {
    const r = boxRef.current.getBoundingClientRect();
    const p = ((clientX - r.left) / r.width) * 100;
    setSplit(Math.max(8, Math.min(92, p)));
  };
  return (
    <div
      className="stealth"
      ref={boxRef}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && move(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <div
        className="stealth-layer"
        role="img"
        aria-label="A shared code editor split by a line you can drag. Left of the line is your screen with the MocoCue overlay over the code; right of it is what the call sees: the same code with no overlay."
      >
        <CodeLines />
        <div className="stealth-ov" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          <MiniOverlay q="What is the time complexity?" a="O(1) for get and put. The dictionary finds the entry directly and moving it to the end never scans the list." />
        </div>
      </div>
      <span className="stealth-tag stealth-tag-l">Your screen</span>
      <span className="stealth-tag stealth-tag-r">What the call sees</span>
      <div className="stealth-handle" style={{ left: `${split}%` }} aria-hidden="true">
        <span className="stealth-pill">Invisible to others</span>
      </div>
    </div>
  );
}

export function StageProfile() {
  return (
    <div className="profile">
      <div className="profile-cards">
        <div className="pc">
          <p className="pc-k">Resume</p>
          <p className="pc-name">Jordan Lee</p>
          <p className="pc-sub">Senior Backend Engineer, Northwind</p>
          <ul>
            <li>7 years building billing systems</li>
            <li>Cut payment failures by 35%</li>
          </ul>
        </div>
        <div className="pc">
          <p className="pc-k">Job description</p>
          <p className="pc-name">Staff Engineer</p>
          <p className="pc-sub">Contoso Pay · Remote, EU</p>
          <ul>
            <li>Own reliability of the payments core</li>
            <li>6+ years on distributed systems</li>
          </ul>
        </div>
      </div>
      <div className="profile-ov">
        <MiniOverlay
          q="Why should we hire you?"
          a="Because I have already done this work. I spent seven years on billing systems at Northwind and the reliability push I led cut payment failures by 35 percent, which is exactly what this role owns."
        />
      </div>
    </div>
  );
}

/* ---------- "Inside every call" demo scenes ---------- */
const SCENES = [
  {
    app: 'Interview · Video call',
    who: ['Interviewer', 'You'],
    q: 'Walk me through how you would scale this service.',
    a: 'Start with the bottleneck: reads. Add a cache in front of the database, then shard writes by customer once one node can’t keep up.',
  },
  {
    app: 'Sales call · Video call',
    who: ['Prospect', 'You'],
    q: 'What does it cost for a team of forty?',
    a: 'Forty seats fits the team plan. Offer the yearly price, mention the pilot month, and ask who else signs off.',
  },
  {
    app: 'Lecture · Live class',
    who: ['Lecturer', 'You'],
    q: 'Who can explain why the sky is blue?',
    a: 'Sunlight scatters off air molecules, and shorter blue wavelengths scatter the most (Rayleigh scattering).',
  },
];

export function CallScenes({ progress = 0 }) {
  const idx = Math.min(SCENES.length - 1, Math.floor(progress * SCENES.length));
  const s = SCENES[idx];
  return (
    <div className="scene" data-scene={idx}>
      <div className="scene-bar">
        <i />
        <i />
        <i />
        <span>{s.app}</span>
      </div>
      <div className="scene-body">
        <div className="scene-tiles">
          {s.who.map((w, i) => (
            <div key={w} className={`scene-tile t${i}`}>
              <span className="scene-avatar">{w[0]}</span>
              <span className="scene-name">{w}</span>
            </div>
          ))}
        </div>
        <div className="scene-ov">
          <MiniOverlay q={s.q} a={s.a} />
        </div>
      </div>
      <div className="scene-steps" aria-hidden="true">
        {SCENES.map((_, i) => (
          <i key={i} className={i === idx ? 'on' : ''} />
        ))}
      </div>
    </div>
  );
}
