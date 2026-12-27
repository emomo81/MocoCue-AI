import { Pill, DownloadPill } from './ui.jsx';
import { ArrowRight, ArrowUpRight } from './icons.jsx';
import { REPO_URL } from '../site.js';

const COLS = [
  {
    title: 'Product',
    links: [
      ['Documentation', '/docs/'],
      ['AI Meeting Assistant', '/meeting-assistant/'],
      ['Notepad', '/notepad/'],
      ['Supported Apps', '/supported-apps/'],
      ['Companion', '/companion/'],
      ['Demo', '/demo/'],
    ],
  },
  {
    title: 'Legal',
    links: [
      ['Privacy Policy', '/privacy/'],
      ['Companion Privacy', '/companion-privacy/'],
      ['Terms of Use', '/terms/'],
      ['Security', '/security/'],
      ['License', `${REPO_URL}/blob/main/LICENSE`, true],
    ],
  },
  {
    title: 'Support',
    links: [
      ['Get Help', '/contact/'],
      ['Troubleshooting', '/troubleshooting/'],
      ['Report a Bug', `${REPO_URL}/issues`, true],
      ['Changelog', '/changelog/'],
    ],
  },
  {
    title: 'Project',
    links: [
      ['About', '/about/'],
      ['Support the Project', '/contribute/'],
      ['GitHub', REPO_URL, true],
      ['Enterprise', '/enterprise/'],
    ],
  },
];

function FooterArt() {
  return (
    <svg className="footer-art-svg" viewBox="0 0 1552 566" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="fa-word" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cbb8f7" />
          <stop offset="0.55" stopColor="#a58af0" />
          <stop offset="1" stopColor="#8f74e6" />
        </linearGradient>
        <linearGradient id="fa-ridge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b39cf3" />
          <stop offset="1" stopColor="#efe9fb" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fa-ridge2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d7c9fa" />
          <stop offset="1" stopColor="#f3effc" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 400 L180 330 L320 372 L470 290 L600 350 L760 262 L900 330 L1040 250 L1200 318 L1350 240 L1552 300 V566 H0Z" fill="url(#fa-ridge2)" opacity="0.8" />
      <text x="776" y="430" textAnchor="middle" fontFamily="Geist, Arial, sans-serif" fontWeight="700" fontSize="300" letterSpacing="22" fill="url(#fa-word)" opacity="0.85">
        MOCOCUE
      </text>
      <path d="M0 470 L160 420 L300 458 L430 396 L560 446 L700 380 L860 440 L990 372 L1140 430 L1290 360 L1440 410 L1552 380 V566 H0Z" fill="url(#fa-ridge)" opacity="0.65" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="ft-outer">
        <div className="ft-card">
          <div className="ft-card-bg" aria-hidden="true" />
          <div className="ft-grid">
            <div className="ft-cta">
              <h2 className="ft-title">
                {['Put', 'it', 'on', 'your', 'own', 'machine.'].map((w, i, arr) => (
                  <span key={w}>
                    <span className="reveal ft-word" style={{ '--d': `${40 + i * 55}ms` }}>
                      {w}
                    </span>
                    {i < arr.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </h2>
              <p className="ft-sub reveal" style={{ '--d': '320ms' }}>
                A live-conversation assistant for your computer. Meetings are saved on your machine, and local models can keep the AI there too.
              </p>
              <div className="ft-btns reveal" style={{ '--d': '420ms' }}>
                <DownloadPill />
                <Pill href="/docs" tone="paper" className="footer-cta ft-docs">
                  Read the docs <ArrowRight size={15} />
                </Pill>
              </div>
              <p className="ft-os reveal" style={{ '--d': '520ms' }}>
                macOS 12+ · Windows 10/11
              </p>
            </div>
            <nav aria-label="Footer" className="ft-nav">
              {COLS.map((c, ci) => (
                <div key={c.title} className={`ft-col reveal ${c.mobileHidden ? 'ft-col-mhide' : ''}`} style={{ '--d': `${300 + ci * 60}ms` }}>
                  <h3>{c.title}</h3>
                  <ul>
                    {c.links.map(([label, href, ext]) => (
                      <li key={label}>
                        <a href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                          <span className="ul-anim">{label}</span>
                          {ext && <ArrowUpRight size={11} />}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <div className="ft-art">
              <div className="ft-art-inner reveal" style={{ '--d': '260ms' }} aria-hidden="true">
                <FooterArt />
                <div className="ft-fog" />
                <div className="ft-fog ft-fog-near" />
              </div>
              <div className="ft-legal">
                <p>This project is based on Natively, originally developed by Natively AI Private Limited.</p>
                <p>
                  <span className="ft-legal-long">Source-available under the Natively Personal Use Source License</span> · Made for Mac and Windows
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
