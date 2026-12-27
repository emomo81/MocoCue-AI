import { useEffect, useRef, useState } from 'react';
import { Globe, ChevronDown, ChevronUp, Menu, Close, ArrowRight } from './icons.jsx';
import { useScrolledPast } from './hooks.js';

export const LANGUAGES = [
  ['English', 'EN', 'English'],
  ['Español', 'ES', 'Español'],
  ['Português (Brasil)', 'PT-BR', 'Português (Brasil)'],
  ['Deutsch', 'DE', 'Deutsch'],
  ['Français', 'FR', 'Français'],
  ['日本語', 'JA', '日本語'],
  ['한국어', 'KO', '한국어'],
  ['Bahasa Indonesia', 'ID', 'Bahasa Indonesia'],
  ['简体中文', 'ZH-CN', '简体中文'],
  ['العربية', 'AR', 'العربية'],
  ['Türkçe', 'TR', 'Türkçe'],
  ['Tiếng Việt', 'VI', 'Tiếng Việt'],
  ['Italiano', 'IT', 'Italiano'],
  ['Polski', 'PL', 'Polski'],
  ['Nederlands', 'NL', 'Nederlands'],
  ['繁體中文', 'ZH-TW', '繁體中文'],
  ['हिन्दी', 'HI', 'हिन्दी'],
  ['Русский', 'RU', 'Русский'],
  ['ไทย', 'TH', 'ไทย'],
  ['Português (Portugal)', 'PT-PT', 'Português (Portugal)'],
];

export function Wordmark({ className = '' }) {
  return (
    <span className={`wordmark ${className}`} aria-label="MocoCue AI">
      mococue
    </span>
  );
}

function FeaturesMenu({ open, onClose }) {
  return (
    <div id="nav-features-menu" className={`nav-pop features-pop ${open ? 'open' : ''}`} role="menu" aria-hidden={!open}>
      <div className="fp-list">
        <a href="/notepad/" className="fp-item" role="menuitem" onClick={onClose} tabIndex={open ? 0 : -1}>
          <span className="fp-icon fp-icon-notes" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="fp-text">
            <span className="fp-title">Notepad</span>
            <span className="fp-desc">The AI notepad for people in back-to-back calls</span>
          </span>
        </a>
        <a href="/chat/" className="fp-item" role="menuitem" onClick={onClose} tabIndex={open ? 0 : -1}>
          <span className="fp-icon fp-icon-chat" aria-hidden="true">
            <b>|</b>Ask
          </span>
          <span className="fp-text">
            <span className="fp-title">Chat</span>
            <span className="fp-desc">AI chat that already knows what the call is about</span>
          </span>
        </a>
        <a href="/supported-apps/" className="fp-item" role="menuitem" onClick={onClose} tabIndex={open ? 0 : -1}>
          <span className="fp-icon fp-icon-stealth" aria-hidden="true">
            <svg viewBox="0 0 28 28" width="30" height="30">
              <circle cx="14" cy="14" r="11.5" fill="none" stroke="#fff" strokeWidth="2.4" />
              <path d="M9 19V9.4l5 5.8 5-5.8V19" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="fp-text">
            <span className="fp-title">
              Screen Sharing
            </span>
            <span className="fp-desc">What stays out of a screen share, and what doesn’t</span>
          </span>
        </a>
      </div>
      <a href="/phone/" className="fp-card" role="menuitem" onClick={onClose} tabIndex={open ? 0 : -1}>
        <span className="fp-art" aria-hidden="true">
          <span className="fp-phone">
            <span className="fp-phone-top">
              <b>9:41</b>
              <i />
            </span>
            <span className="fp-phone-head">
              <b>mococue</b>
              <em>● Connected</em>
            </span>
            <span className="fp-phone-lines">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          </span>
        </span>
        <span className="fp-card-title">MocoCue on your phone</span>
        <span className="fp-card-more">
          Learn more <ArrowRight size={12} />
        </span>
      </a>
    </div>
  );
}

function LanguageMenu({ open, current, onPick }) {
  return (
    <div className={`nav-pop lang-pop ${open ? 'open' : ''}`} role="listbox" aria-label="Language" aria-hidden={!open}>
      {LANGUAGES.map(([name, code]) => (
        <button
          key={code}
          type="button"
          role="option"
          aria-selected={current === code}
          tabIndex={open ? 0 : -1}
          className={`lang-opt ${current === code ? 'active' : ''}`}
          onClick={() => onPick(code)}
        >
          <span className="lang-name">{name}</span>
          <span className="lang-code">{code}</span>
          {current === code && <span className="lang-dot" aria-hidden="true" />}
        </button>
      ))}
    </div>
  );
}

export default function Nav({ active = '' }) {
  const scrolled = useScrolledPast(24);
  const [menu, setMenu] = useState(null); // 'features' | 'lang' | null
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [lang, setLang] = useState('EN');
  const navRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setMenu(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenu(null);
        setPhoneOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = phoneOpen ? 'hidden' : '';
  }, [phoneOpen]);

  const island = scrolled || phoneOpen;
  const toggle = (name) => setMenu((m) => (m === name ? null : name));

  return (
    <>
      <div className={`nav-wrap ${island ? 'is-island' : ''}`}>
        <nav className="site-nav" ref={navRef} aria-label="Main">
          <div className="nav-glass" aria-hidden="true" />
          <div className="nav-side nav-left">
            <a href="/" className="nav-logo" aria-label="MocoCue AI home">
              <Wordmark />
            </a>
          </div>
          <div className="nav-links">
            <button
              type="button"
              className={`nav-link ${menu === 'features' ? 'on' : ''}`}
              aria-expanded={menu === 'features'}
              aria-controls="nav-features-menu"
              onClick={() => toggle('features')}
            >
              Features
            </button>
            <a href="/enterprise" className={`nav-link ${active === 'enterprise' ? 'on' : ''}`}>
              Enterprise
            </a>
            <a href="/docs" className={`nav-link ${active === 'docs' ? 'on' : ''}`}>
              Docs
            </a>
          </div>
          <div className="nav-side nav-right">
            <div className="lang-wrap">
              <button
                type="button"
                className={`lang-btn ${menu === 'lang' ? 'open' : ''}`}
                aria-haspopup="listbox"
                aria-expanded={menu === 'lang'}
                aria-label={`Language: ${LANGUAGES.find((l) => l[1] === lang)[0]}`}
                onClick={() => toggle('lang')}
              >
                <Globe />
                <span>{lang.split('-')[0]}</span>
                {menu === 'lang' ? <ChevronUp size={9} /> : <ChevronDown size={9} />}
              </button>
              <LanguageMenu
                open={menu === 'lang'}
                current={lang}
                onPick={(c) => {
                  setLang(c);
                  setMenu(null);
                }}
              />
            </div>
          </div>
          <button
            type="button"
            className="nav-burger"
            aria-label="Toggle menu"
            aria-expanded={phoneOpen}
            aria-controls="nav-phone-menu"
            onClick={() => setPhoneOpen((o) => !o)}
          >
            {phoneOpen ? <Close size={20} /> : <Menu size={20} />}
          </button>
          <FeaturesMenu open={menu === 'features'} onClose={() => setMenu(null)} />
        </nav>
      </div>

      <div className={`phone-backdrop ${phoneOpen ? 'open' : ''}`} onClick={() => setPhoneOpen(false)} aria-hidden="true" />
      <div id="nav-phone-menu" className={`phone-menu ${phoneOpen ? 'open' : ''}`} aria-hidden={!phoneOpen}>
        <div className="pm-links">
          <a href="/#features" onClick={() => setPhoneOpen(false)} tabIndex={phoneOpen ? 0 : -1}>
            Features
          </a>
          <a href="/enterprise" tabIndex={phoneOpen ? 0 : -1}>
            Enterprise
          </a>
          <a href="/docs" tabIndex={phoneOpen ? 0 : -1}>
            Docs
          </a>
        </div>
        <p className="pm-label">Language</p>
        <div className="pm-langs" role="listbox" aria-label="Language">
          {LANGUAGES.map(([name, code]) => (
            <button
              key={code}
              type="button"
              role="option"
              aria-selected={lang === code}
              tabIndex={phoneOpen ? 0 : -1}
              className={lang === code ? 'active' : ''}
              onClick={() => setLang(code)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
