import { useEffect, useMemo, useRef } from 'react';

const icon = (fill, inner = '') =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'><rect x='1' y='1' width='18' height='18' rx='4' fill='${fill}'/>${inner}</svg>`
  )}`;
const ICONS = {
  win: icon('#3b8de0', "<path d='M5 5h4.5v4.5H5zM10.5 5H15v4.5h-4.5zM5 10.5h4.5V15H5zM10.5 10.5H15V15h-4.5z' fill='#fff'/>"),
  search: icon('#e6e6e6', "<circle cx='9' cy='9' r='3.5' fill='none' stroke='#555' stroke-width='1.6'/><path d='M11.5 11.5 14 14' stroke='#555' stroke-width='1.6'/>"),
  folder: icon('#f3c94b', "<path d='M4 7h5l1 1.5h6V14H4z' fill='#fff' opacity='.7'/>"),
  edge: icon('#1a9be0', "<circle cx='10' cy='10' r='5' fill='#3fd18b'/>"),
  store: icon('#2e9a5a', "<rect x='6' y='7' width='8' height='7' rx='1' fill='#fff'/>"),
  word: icon('#2b5bb7', "<path d='M6 6h8v8H6z' fill='#fff' opacity='.85'/>"),
  excel: icon('#1f7a45', "<path d='M6 6h8v8H6z' fill='#fff' opacity='.85'/>"),
  mail: icon('#1677d2', "<path d='M5 7h10v6H5z' fill='#fff'/><path d='m5 7 5 4 5-4' fill='none' stroke='#1677d2'/>"),
  files: icon('#f3c94b'),
  settings: icon('#7c7c7c', "<circle cx='10' cy='10' r='3' fill='none' stroke='#fff' stroke-width='1.6'/>"),
  moco: icon('#9c6ff3', "<path d='M6 14V7l4 4.5L14 7v7' fill='none' stroke='#fff' stroke-width='1.8' stroke-linejoin='round'/>"),
  note: icon('#d9d9d9', "<path d='M6 7h8M6 10h8M6 13h5' stroke='#777' stroke-width='1.2'/>"),
};
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import { Pill } from '../components/ui.jsx';
import { Download as DownloadIcon, GitHub, ArrowRight } from '../components/icons.jsx';
import { DOWNLOADS, REPO_URL } from '../site.js';
import '../styles/pages.css';

function Taskbar() {
  return (
    <div className="w-taskbar">
      {['win', 'search', 'folder', 'edge', 'store'].map((k) => (
        <img key={k} src={ICONS[k]} alt="" className="w-tb-ic" />
      ))}
      <span className="w-clock">11:16</span>
    </div>
  );
}

function Cursor({ style }) {
  return (
    <svg className="w-cursor" style={style} width="16" height="20" viewBox="0 0 16 20" aria-hidden="true">
      <path d="M1 1v15l4-4 3 7 3-1-3-7h6z" fill="#111" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

function ShotExplorer({ file }) {
  return (
    <div className="w-shot">
      <div className="w-window">
        <div className="w-title">
          <span>Downloads</span>
          <i />
        </div>
        <div className="w-addr">
          <span>←</span>
          <span>→</span>
          <span className="w-path">Downloads</span>
          <span className="w-find">Search</span>
        </div>
        <div className="w-explorer">
          <ul className="w-side">
            <li>Home</li>
            <li>Desktop</li>
            <li className="on">Downloads</li>
            <li>Documents</li>
          </ul>
          <div className="w-files">
            <p className="w-cols">
              <span>Name</span>
              <span>Type</span>
            </p>
            <p className="w-today">Today</p>
            <p className="w-file on">
              <span>
                <img src={ICONS.moco} alt="" className="w-file-ic" />
                {file}
              </span>
              <span>Application</span>
            </p>
          </div>
        </div>
      </div>
      <Cursor style={{ left: '52%', top: '60%' }} />
      <Taskbar />
    </div>
  );
}

function ShotWarning({ file }) {
  return (
    <div className="w-shot">
      <div className="w-smart">
        <p className="ws-t">Windows protected your PC</p>
        <p className="ws-p">An unrecognised app was stopped from starting. Running it might put your PC at risk.</p>
        <p className="ws-more">More info</p>
        <p className="ws-kv">
          App: {file}
          <br />
          Publisher: Unknown publisher
        </p>
        <div className="ws-btns">
          <span className="on">Run anyway</span>
          <span>Don’t run</span>
        </div>
      </div>
      <Cursor style={{ left: '67%', top: '68%' }} />
      <Taskbar />
    </div>
  );
}

function ShotStart() {
  return (
    <div className="w-shot">
      <div className="w-start">
        <p className="wst-search">Search for apps, settings, and documents</p>
        <p className="wst-h">
          Pinned <span>All apps</span>
        </p>
        <div className="wst-grid">
          {[
            ['Edge', 'edge'],
            ['Word', 'word'],
            ['Excel', 'excel'],
            ['Mail', 'mail'],
            ['Files', 'files'],
            ['Settings', 'settings'],
          ].map(([n, k]) => (
            <span key={n}>
              <img src={ICONS[k]} alt="" />
              {n}
            </span>
          ))}
        </div>
        <p className="wst-h">Recommended</p>
        <div className="wst-rec">
          <span className="on">
            <img src={ICONS.moco} alt="" />
            <b>
              MocoCue
              <br />
              <small>Recently added</small>
            </b>
          </span>
          <span>
            <img src={ICONS.note} alt="" />
            <b>
              Notes.txt
              <br />
              <small>Yesterday</small>
            </b>
          </span>
        </div>
      </div>
      <Cursor style={{ left: '30%', top: '70%' }} />
      <Taskbar />
    </div>
  );
}

/** The file's name as it lands in Downloads: the last part of its link. */
const fileName = (url) => decodeURIComponent(new URL(url, window.location.href).pathname.split('/').pop());

/** Starts the download once when the page is opened, not on a reload or on Back. */
function useAutoDownload(url) {
  const started = useRef(false);
  useEffect(() => {
    if (!url || started.current) return;
    const [visit] = performance.getEntriesByType('navigation');
    if (visit && visit.type !== 'navigate') return;
    started.current = true;
    window.location.assign(url);
  }, [url]);
}

/** Shown while DOWNLOADS (site.js) has no installer for the visitor's system. */
function NoPublicDownload({ mac }) {
  const guideHref = mac ? '/install-mac/' : '/install-windows/';
  const guideLabel = mac ? 'macOS install guide' : 'Windows install guide';
  return (
    <div className="page subpage dl-page">
      <Nav />
      <main className="dl dl-empty">
        <header className="dl-head">
          <span className="dl-badge hero-in">
            <i aria-hidden="true" />
            Source-available · No prebuilt installer
          </span>
          <h1 className="dl-title hero-in" style={{ '--i': 1 }}>
            A personal project,
            <br />
            <em>with no public download.</em>
          </h1>
          <p className="dl-lede hero-in" style={{ '--i': 2 }}>
            MocoCue AI is a modified copy of Natively, made for personal use. There is no prebuilt installer to download yet — the full source code and setup guide are available below.
          </p>
          <div className="dl-actions hero-in" style={{ '--i': 3 }}>
            <Pill href={REPO_URL} target="_blank" rel="noopener noreferrer" className="dl-cta" icon={<GitHub size={15} />}>
              View on GitHub
            </Pill>
            <Pill href={guideHref} tone="paper" className="dl-cta-sec">
              {guideLabel} <ArrowRight size={14} />
            </Pill>
          </div>
        </header>
        <section className="dl-options hero-in" style={{ '--i': 4 }} aria-label="Ways to get started">
          <a href={guideHref} className="dl-option-card">
            <span className="dl-opt-k">01 · Recommended</span>
            <h2>Build &amp; run from source</h2>
            <p>Clone the repository and follow the step-by-step instructions for {mac ? 'macOS 12+' : 'Windows 10/11'}.</p>
            <span className="dl-opt-go">
              Open {guideLabel} <ArrowRight size={13} />
            </span>
          </a>
          <a href="/ai-keys/" className="dl-option-card">
            <span className="dl-opt-k">02 · Setup</span>
            <h2>Bring your own AI key</h2>
            <p>Works with OpenAI, Anthropic, Gemini, or fully offline local models. Configure everything in Settings.</p>
            <span className="dl-opt-go">
              Read AI keys guide <ArrowRight size={13} />
            </span>
          </a>
          <a href="/docs/" className="dl-option-card">
            <span className="dl-opt-k">03 · Reference</span>
            <h2>Explore the documentation</h2>
            <p>Keyboard shortcuts, supported meeting apps, privacy details, and troubleshooting tips.</p>
            <span className="dl-opt-go">
              Browse docs <ArrowRight size={13} />
            </span>
          </a>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default function DownloadPage() {
  const os = useMemo(() => {
    const p = new URLSearchParams(window.location.search).get('os');
    if (p === 'mac') return 'mac';
    if (p === 'windows') return 'windows';
    return /Mac/i.test(navigator.platform || navigator.userAgent) && !/Win/i.test(navigator.userAgent) ? 'mac' : 'windows';
  }, []);
  const mac = os === 'mac';
  const url = DOWNLOADS[os];
  useAutoDownload(url);
  if (!url) return <NoPublicDownload mac={mac} />;
  const file = fileName(url);
  const other = mac ? 'windows' : 'mac';
  return (
    <div className="page subpage dl-page">
      <Nav />
      <main className="dl">
        <header className="dl-head">
          <h1 className="dl-title hero-in">
            Thanks for downloading.
            <br />
            <em>A few steps left.</em>
          </h1>
          <p className="dl-lede hero-in" style={{ '--i': 1 }}>
            Your download has started. If the file hasn’t arrived, use the button.
          </p>
          <div className="hero-in" style={{ '--i': 2 }}>
            <Pill href={url} className="dl-cta" icon={<DownloadIcon size={15} />}>
              Download {file}
            </Pill>
          </div>
          {DOWNLOADS[other] && (
            <p className="dl-others hero-in" style={{ '--i': 3 }}>
              For another computer: <a href={`/download?os=${other}`}>{mac ? 'Windows 10/11' : 'Mac'}</a>.
            </p>
          )}
        </header>
        <ol className="dl-list">
          <li className="hero-in" style={{ '--i': 4 }}>
            <ShotExplorer file={file} />
            <p className="dl-text">
              <b className="dl-n">1</b> Open <b>{file}</b> from your <b>Downloads</b> folder
            </p>
          </li>
          <li className="hero-in" style={{ '--i': 5 }}>
            <ShotWarning file={file} />
            <p className="dl-text">
              <b className="dl-n">2</b> {mac ? 'If macOS asks, choose ' : 'If Windows shows a warning, choose '}
              <b>{mac ? 'Open' : 'More info'}</b>
              {mac ? '' : ', then '}
              {!mac && <b>Run anyway</b>}
            </p>
          </li>
          <li className="hero-in" style={{ '--i': 6 }}>
            <ShotStart />
            <p className="dl-text">
              <b className="dl-n">3</b> Finish the installer, then open <b>MocoCue</b> from the {mac ? 'Applications folder' : 'Start menu'}
            </p>
          </li>
        </ol>
        <aside className="dl-rec hero-in" style={{ '--i': 7 }}>
          <p className="dl-rec-k">
            <span>Tip</span>
            <b className="dl-rec-logo">
              <i /> Your AI key
            </b>
          </p>
          <div className="dl-rec-main">
            <p className="dl-rec-copy">
              MocoCue works with OpenAI, Anthropic, Gemini and local models. Add your own key in <b>Settings › AI Providers</b> and it is ready for your first call.
            </p>
            <Pill href="/ai-keys/" className="dl-rec-cta">
              Set up your AI key
            </Pill>
          </div>
        </aside>
        <p className="dl-older hero-in" style={{ '--i': 8 }}>
          See what changed in the <a href="/changelog/">changelog</a>.
        </p>
      </main>
      <Footer />
    </div>
  );
}
