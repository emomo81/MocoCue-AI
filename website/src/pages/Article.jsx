import { useEffect } from 'react';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import { useRevealAll } from '../components/hooks.js';
import { WaveLines } from './shared.jsx';
import { Block, parse } from '../markdown.jsx';
import '../styles/pages.css';
import '../styles/article.css';

const SOURCES = import.meta.glob('../../content/*.md', { query: '?raw', import: 'default', eager: true });

/** One page of content/*.md. Its folder's index.html names it in data-page. */
export default function Article() {
  useRevealAll();
  // The text is drawn after the page loads, so the browser can't find #section itself.
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);
  const slug = document.documentElement.dataset.page;
  const [title, lead, ...body] = parse(SOURCES[`../../content/${slug}.md`]);
  return (
    <div className="page subpage">
      <Nav active="docs" />
      <div className="docs">
        <div className="docs-top art-top">
          <div className="docs-waves" aria-hidden="true"><WaveLines /></div>
          <header className="d-header">
            <h1 className="d-h1 art-h1">{title.text}</h1>
            <p>{lead.text}</p>
          </header>
        </div>
        <main className="article">
          {body.map((b, i) => <Block key={i} block={b} />)}
          <p className="art-back"><a href="/docs/">All guides</a></p>
        </main>
        <Footer />
      </div>
    </div>
  );
}
