import { useEffect, useRef, useState } from 'react';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import { Overlay, StickyDownload } from '../components/ui.jsx';
import { Search, ChevronLeft, ChevronRight, ArrowRight } from '../components/icons.jsx';
import { useRevealAll } from '../components/hooks.js';
import { WaveLines } from './shared.jsx';
import '../styles/pages.css';
import '../styles/article.css';

const LIBRARY = [
  ['Getting started', 'Install it, allow what it needs, and ask your first question.', [['Install on Windows', 'install-windows'], ['Install on a Mac', 'install-mac'], ['Your first meeting', 'first-meeting'], ['Keyboard shortcuts', 'shortcuts'], ['See it in action', 'demo']]],
  ['Features', 'What it does during a conversation and afterwards.', [['AI meeting assistant', 'meeting-assistant'], ['Notepad', 'notepad'], ['Chat', 'chat'], ['Follow along on your phone', 'phone'], ['MocoCue AI Companion', 'companion']]],
  ['AI and privacy', 'Choose which AI you use, and see where your data goes.', [['Use your own AI key', 'ai-keys'], ['Run it with local models', 'local-ai'], ['Privacy policy', 'privacy'], ['Companion privacy policy', 'companion-privacy'], ['Security', 'security']]],
  ['Help', 'Common problems, and how to clear them.', [['Troubleshooting', 'troubleshooting'], ['Supported apps', 'supported-apps'], ['Get help', 'contact']]],
  ['The project', 'Where MocoCue AI comes from, and how to take part.', [['About MocoCue AI', 'about'], ['Support the project', 'contribute'], ['Terms of use', 'terms'], ['License', 'license'], ['Changelog', 'changelog']]],
];
const ALL_PAGES = LIBRARY.flatMap(([, , links]) => links);

const RECENT = [
  ['Install on Windows', 'Download and install on Windows 10 and 11.', 'Start here', 'install-windows'],
  ['Your first meeting', 'Speech, a model, and your first question.', '', 'first-meeting'],
  ['Keyboard shortcuts', 'Ask, hide, capture and move.', '', 'shortcuts'],
  ['MocoCue AI Companion', 'Send the page you are reading to the app.', '', 'companion'],
  ['Run it with local models', 'Keep your questions and audio on your computer.', '', 'local-ai'],
  ['Troubleshooting', 'No transcript, no answer, or an overlay that shows.', '', 'troubleshooting'],
];

function Library() {
  const ref = useRef(null);
  const [edge, setEdge] = useState([true, false]);
  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdge([el.scrollLeft < 4, el.scrollLeft + el.clientWidth >= el.scrollWidth - 4]);
  };
  useEffect(update, []);
  const go = (dir) => {
    const el = ref.current;
    el.scrollBy({ left: dir * 336, behavior: 'smooth' });
  };
  return (
    <section className="dsec">
      <div className="lib-head">
        <h2 className="d-h2">The whole library</h2>
        <p className="d-lead">
          {ALL_PAGES.length} pages in {LIBRARY.length} sections. Move through them sideways.
        </p>
      </div>
      <div className="lib-arrows">
        <button type="button" className="lg lg-paper lg-sm lib-arrow" aria-label="Previous sections" disabled={edge[0]} onClick={() => go(-1)}>
          <span className="lg-content">
            <ChevronLeft size={15} />
          </span>
        </button>
        <button type="button" className="lg lg-paper lg-sm lib-arrow" aria-label="Next sections" disabled={edge[1]} onClick={() => go(1)}>
          <span className="lg-content">
            <ChevronRight size={15} />
          </span>
        </button>
      </div>
      <div className="lib-track" ref={ref} onScroll={update}>
        {LIBRARY.map(([t, d, links], i) => (
          <section key={t} className={`lib-panel lp-${i % 5}`}>
            <h3>{t}</h3>
            <p className="lp-count">
              {links.length} {links.length === 1 ? 'page' : 'pages'}
            </p>
            <p className="lp-desc">{d}</p>
            <ul>
              {links.map(([label, slug]) => (
                <li key={slug}>
                  <a href={`/${slug}/`}>{label}</a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

export default function Docs() {
  useRevealAll();
  const [query, setQuery] = useState('');
  const wanted = query.trim().toLowerCase();
  const found = wanted ? ALL_PAGES.filter(([label, slug]) => `${label} ${slug}`.toLowerCase().includes(wanted)) : [];
  return (
    <div className="page subpage">
      <Nav active="docs" />
      <div className="docs">
        <div className="docs-top">
          <div className="docs-waves" aria-hidden="true">
            <WaveLines />
          </div>
          <header className="d-header">
            <h1 className="d-h1 hero-in">Documentation.</h1>
            <p className="hero-in" style={{ '--i': 1 }}>
              Installation, every feature, privacy, and the fixes for what goes wrong.
            </p>
            <div className="d-search hero-in" style={{ '--i': 2 }}>
              <label className="dg-search">
                <Search size={15} />
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a guide" aria-label="Find a guide" />
              </label>
            </div>
            {wanted && (
              <div className="d-results" role="status">
                {found.map(([label, slug]) => <a key={slug} href={`/${slug}/`}>{label}</a>)}
                {!found.length && <p>No guide with that name. Try another word.</p>}
              </div>
            )}
            <p className="d-count hero-in" style={{ '--i': 3 }}>
              Install, features, privacy, fixes · {ALL_PAGES.length} pages
            </p>
          </header>
        </div>

        <main className="docs-main">
          <section className="behaves">
            <h2 className="sr-only">How it behaves</h2>
            <a href="/supported-apps/" className="beh-callout beh-l">
              <h3>It answers where you are looking</h3>
              <p>The reply appears in a floating overlay that most apps can leave out of a screen share.</p>
              <i className="beh-line" />
            </a>
            <div className="beh-ov">
              <Overlay actionsAlign="start" tint="strong">
                <div className="beh-chat">
                  <p className="beh-q">A page that loaded in a second last week now takes five. Where do you start?</p>
                  <p className="beh-a">
                    I’d start with the slow request itself. Profile it and see whether the time goes to the database, the network or rendering, because a page that
                    slowed down this suddenly usually has one new cause…
                  </p>
                </div>
              </Overlay>
            </div>
            <div className="beh-right">
              <a href="/first-meeting/" className="beh-callout beh-r">
                <h3>It listens once you start</h3>
                <p>System audio and your microphone are captured as two channels from the moment you press Start.</p>
                <i className="beh-line" />
              </a>
              <a href="/privacy/" className="beh-callout beh-r">
                <h3>Meetings are saved on your disk</h3>
                <p>Audio and questions go to the providers you choose. With local models, they stay on your computer.</p>
                <i className="beh-line" />
              </a>
            </div>
          </section>

          <Library />

          <section className="dsec recent">
            <h2 className="d-h2 reveal">Good places to start</h2>
            <p className="d-lead reveal">The guides most people need first.</p>
            <ul className="recent-grid">
              {RECENT.map(([t, d, tag, slug], i) => (
                <li key={t} className="reveal" style={{ '--d': `${i * 50}ms` }}>
                  <a href={`/${slug}/`}>
                    <h3>
                      {t} {tag && <em>{tag}</em>}
                    </h3>
                    <p>{d}</p>
                    <span className="recent-go">
                      Read <ArrowRight size={12} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </main>
        <Footer />
      </div>
      <StickyDownload />
    </div>
  );
}
