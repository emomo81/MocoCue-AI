// Renders the small part of Markdown that content/*.md uses. The same files are
// readable on GitHub, which is where the app's links go until the site is online.
import { Fragment } from 'react';

/** ./privacy.md on GitHub is /privacy/ here. */
export const siteHref = (href) => href.replace(/^\.\/([a-z-]+)\.md(?=#|$)/, '/$1/').replace(/^\.\.\/public\//, '/');
export const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const INLINE = /(`[^`]+`|\*\*.+?\*\*|\[[^\]]+\]\([^)\s]+\))/g;

function Inline({ text }) {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith('**')) return <strong key={i}><Inline text={part.slice(2, -2)} /></strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (!link) return <Fragment key={i}>{part}</Fragment>;
    const outside = /^https:/.test(link[2]) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    return <a key={i} href={siteHref(link[2])} {...outside}>{link[1]}</a>;
  });
}

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

export function parse(source) {
  const lines = source.replace(/\r/g, '').split('\n');
  const blocks = [];
  let i = 0;
  const take = (test) => {
    const out = [];
    while (i < lines.length && test(lines[i])) out.push(lines[i++]);
    return out;
  };
  while (i < lines.length) {
    const line = lines[i];
    const heading = /^(#{1,3}) (.+)$/.exec(line);
    if (!line.trim()) i++;
    else if (heading) { blocks.push({ type: `h${heading[1].length}`, text: heading[2] }); i++; }
    else if (line.startsWith('```')) {
      i++;
      blocks.push({ type: 'code', text: take((l) => !l.startsWith('```')).join('\n') });
      i++;
    } else if (line.startsWith('|')) {
      const [head, , ...rows] = take((l) => l.startsWith('|')).map(cells);
      blocks.push({ type: 'table', head, rows });
    } else if (line.startsWith('> ')) blocks.push({ type: 'note', text: take((l) => l.startsWith('> ')).map((l) => l.slice(2)).join(' ') });
    else if (line.startsWith('- ')) blocks.push({ type: 'ul', items: take((l) => l.startsWith('- ')).map((l) => l.slice(2)) });
    else if (/^\d+\. /.test(line)) {
      blocks.push({ type: 'ol', start: parseInt(line, 10), items: take((l) => /^\d+\. /.test(l)).map((l) => l.replace(/^\d+\. /, '')) });
    } else {
      const video = /^\[Watch: ([^\]]+)\]\(([^)]+\.(?:webm|mp4))\)$/.exec(line);
      if (video) { blocks.push({ type: 'video', label: video[1], src: siteHref(video[2]) }); i++; }
      else { blocks.push({ type: 'p', text: line }); i++; }
    }
  }
  return blocks;
}

export function Block({ block: b }) {
  switch (b.type) {
    case 'h2': return <h2 id={slugify(b.text)}>{b.text}</h2>;
    case 'h3': return <h3 id={slugify(b.text)}>{b.text}</h3>;
    case 'code': return <pre><code>{b.text}</code></pre>;
    case 'note': return <aside className="art-note"><Inline text={b.text} /></aside>;
    case 'ul': return <ul>{b.items.map((t) => <li key={t}><Inline text={t} /></li>)}</ul>;
    case 'ol': return <ol start={b.start}>{b.items.map((t) => <li key={t}><Inline text={t} /></li>)}</ol>;
    // An .mp4 is a film with sound, and has a poster beside it; a .webm is a short silent loop.
    case 'video': return b.src.endsWith('.mp4')
      ? <video controls playsInline preload="metadata" src={b.src} poster={b.src.replace(/\.mp4$/, '.jpg')} aria-label={b.label} />
      : <video controls muted loop playsInline preload="metadata" src={b.src} aria-label={b.label} />;
    case 'table':
      return (
        <div className="art-table" tabIndex={0} role="region" aria-label="Table">
          <table>
            <thead><tr>{b.head.map((c) => <th key={c} scope="col"><Inline text={c} /></th>)}</tr></thead>
            <tbody>{b.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}><Inline text={c} /></td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    default: return <p><Inline text={b.text} /></p>;
  }
}
