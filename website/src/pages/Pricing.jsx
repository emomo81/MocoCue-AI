import { useEffect, useRef, useState } from 'react';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import { StickyDownload } from '../components/ui.jsx';
import { ArrowRight, Check, Plus } from '../components/icons.jsx';
import { useRevealAll } from '../components/hooks.js';
import { ReededHero } from './shared.jsx';
import '../styles/pages.css';

const API_PLANS = [
  { name: 'Standard', badge: 'Basic', desc: 'Essential transcription and AI requests for light, everyday use.', m: 8, feats: ['Light everyday AI usage', 'Light transcription volume', 'Occasional web searches', '-MocoCue Pro features'] },
  { name: 'Pro', badge: 'Recommended', desc: 'The full MocoCue Pro app plus hosted AI for daily work.', m: 15, was: 20, hot: true, feats: ['Daily professional AI usage', 'Regular meeting transcription', 'Frequent web searches', 'MocoCue Pro features'] },
  { name: 'Max', badge: 'High volume', desc: 'Higher volume for developers and teams doing more each month.', m: 25, feats: ['High-volume AI usage', 'Heavy meeting transcription', 'High-volume web searches', 'MocoCue Pro features'] },
  { name: 'Ultra', badge: 'Heavy users', desc: 'For heavy daily use and long meeting days.', m: 35, feats: ['Very high AI usage', 'Very heavy meeting transcription', 'Very high-volume web searches', 'MocoCue Pro features'] },
  { name: 'Unlimited', badge: 'All day', desc: 'All-day meetings and all-day AI usage, under a fair use policy.', m: 45, feats: ['All-day meetings', 'All-day AI usage', '3x Ultra’s web searches', 'MocoCue Pro features'] },
];

const KEY_PLANS = [
  { name: 'Free', badge: 'Your keys', desc: 'Bring your own API keys or a local model. No card needed.', price: '$0', per: '', note: 'Free for personal use', feats: ['Every mode', 'Live answers and notes', 'Local model support', '-MocoCue Pro features'] },
  { name: 'Pro yearly', badge: 'Recommended', desc: 'Every Pro feature on your own keys, renewed each year.', price: '$30', per: '/yr', was: '$39', hot: true, note: 'Cancel anytime', feats: ['Everything in Free', 'Profile Intelligence', 'Auto Answer', 'MocoCue Pro features'] },
  { name: 'Pro lifetime', badge: 'Pay once', desc: 'Every Pro feature on your own keys, paid for once.', price: '$60', per: ' once', was: '$79', note: 'No subscription', feats: ['Everything in Pro yearly', 'Updates included', 'Use on your own machines', 'MocoCue Pro features'] },
];

function priceFor(p, period) {
  if (period === 'Hourly') return { v: `$${(p.m / 40).toFixed(2)}`, per: '/hr', was: p.was ? `$${(p.was / 40).toFixed(2)}` : null, note: 'Billed by the hour' };
  if (period === 'Yearly') return { v: `$${p.m * 10}`, per: '/yr', was: p.was ? `$${p.was * 10}` : null, note: 'Two months free' };
  return { v: `$${p.m}`, per: '/mo', was: p.was ? `$${p.was}` : null, note: 'Cancel anytime' };
}

function Segmented({ options, value, onChange, small, label }) {
  const i = options.indexOf(value);
  return (
    <div className={`seg ${small ? 'seg-sm' : ''}`} role="tablist" aria-label={label}>
      <span className="seg-thumb" style={{ width: `calc((100% - 6px) / ${options.length})`, transform: `translateX(${i * 100}%)` }} aria-hidden="true" />
      {options.map((o) => (
        <button key={o} type="button" role="tab" aria-selected={o === value} className={o === value ? 'on' : ''} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

function PlanCard({ p, price, per, was, note }) {
  return (
    <article className={`plan ${p.hot ? 'plan-hot' : ''}`}>
      {p.hot && was && <span className="plan-off">25% off</span>}
      <div className="plan-head">
        <h2>{p.name}</h2>
        <span className="plan-badge">{p.badge}</span>
      </div>
      <div className="plan-body">
        <p className="plan-desc">{p.desc}</p>
        <p className="plan-price">
          {price}
          {was && <s>{was}</s>}
          <small>{per}</small>
        </p>
        <p className="plan-note">{note}</p>
        <a href="/download" className={`lg ${p.hot ? 'lg-lav' : 'lg-paper'} lg-sm plan-cta`}>
          <span className="lg-content">
            <span className="lg-label">
              Get {p.name.split(' ')[0]} <ArrowRight size={13} />
            </span>
          </span>
        </a>
      </div>
      <ul className="plan-feats">
        {p.feats.map((f) => (
          <li key={f} className={f.startsWith('-') ? 'no' : ''}>
            <Check size={11} /> {f.replace(/^-/, '')}
          </li>
        ))}
      </ul>
    </article>
  );
}

function Plans() {
  const [setup, setSetup] = useState('Let us run it');
  const [period, setPeriod] = useState('Monthly');
  const trackRef = useRef(null);
  const [page, setPage] = useState(0);
  const hosted = setup === 'Let us run it';
  const count = hosted ? API_PLANS.length : KEY_PLANS.length;
  useEffect(() => {
    const t = trackRef.current;
    if (!t) return;
    if (window.matchMedia('(max-width: 639.98px)').matches) {
      // Phones: centre the middle plan, with its neighbours peeking in.
      const cards = t.querySelectorAll('.plan');
      const mid = cards[Math.floor(cards.length / 2)];
      if (mid) t.scrollLeft = mid.offsetLeft - (t.clientWidth - mid.offsetWidth) / 2;
      setPage(Math.floor(cards.length / 2));
    } else {
      t.scrollLeft = hosted ? 7 : 0;
    }
  }, [hosted]);
  const onTrackScroll = () => {
    const t = trackRef.current;
    if (!t) return;
    const cards = Array.from(t.querySelectorAll('.plan'));
    const c = t.scrollLeft + t.clientWidth / 2;
    const dist = (el) => Math.abs(el.offsetLeft + el.offsetWidth / 2 - c);
    let best = 0;
    cards.forEach((el, i) => {
      if (dist(el) < dist(cards[best])) best = i;
    });
    setPage(best);
  };
  return (
    <>
      <div className="setup">
        <p className="sr-only">Choose your setup. The plans below change with your choice.</p>
        <Segmented options={['Bring your own keys', 'Let us run it']} value={setup} onChange={setSetup} label="Choose your setup" />
        <p className="setup-note">
          {hosted ? 'We host the AI, transcription and search. Nothing to set up. · 5 plans' : 'Use your own API keys or a local model. · 3 plans'}
        </p>
      </div>
      <div className="plans-wrap">
        <div className="plans-bar">
          <p>
            <b>{hosted ? 'MocoCue API plans' : 'MocoCue licences'}</b>
            <span>{hosted ? (period === 'Yearly' ? 'Billed once a year.' : period === 'Hourly' ? 'Billed for the hours you use.' : 'Billed every month. Cancel anytime.') : 'Pay yearly or once.'}</span>
          </p>
          {hosted && <Segmented small options={['Hourly', 'Monthly', 'Yearly']} value={period} onChange={setPeriod} label="Billing period" />}
        </div>
        <div className={`plans-track ${hosted ? '' : 'plans-track-keys'}`} ref={trackRef} onScroll={onTrackScroll}>
          {hosted
            ? API_PLANS.map((p) => {
                const pr = priceFor(p, period);
                return <PlanCard key={p.name} p={p} price={pr.v} per={pr.per} was={pr.was} note={pr.note} />;
              })
            : KEY_PLANS.map((p) => <PlanCard key={p.name} p={p} price={p.price} per={p.per} was={p.was} note={p.note} />)}
        </div>
        <div className="plan-dots" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <i key={i} className={i === page ? 'on' : ''} />
          ))}
        </div>
      </div>
      <p className="plans-foot">All prices are in US dollars. Every plan includes all nine modes.</p>
    </>
  );
}

const ROWS = [
  ['Pricing', [
    ['Free option', ['Yes: free for good with your own keys or a local model', 'Partly: free tier, limited sessions', 'Partly: free plan with monthly limits', 'Partly: free install, paid features']],
    ['Month to month', ['$8–$45/mo, cancel any time', 'Usually $20–$150/mo', 'Usually $10–$30 per seat', 'Usually $5–$20/mo']],
    ['Pay once', ['Yes: $60 lifetime licence', 'Rarely', 'No', 'Sometimes']],
  ]],
  ['Staying hidden', [['Hidden from screen share', ['Yes: on every plan', 'Partly: often a paid add-on', 'No: a bot joins the call', 'No: runs in the shared browser']]]],
  ['Your AI', [
    ['Bring your own API keys', ['Yes: OpenAI, Anthropic, OpenRouter or any custom endpoint', 'Rarely', 'No', 'Rarely']],
    ['Local, offline model', ['Yes: fully offline with Ollama', 'No', 'No', 'No']],
    ['AI models', ['Any model your keys reach, or a local one', 'Their own choice of models', 'Their own model', 'Usually one built-in model']],
  ]],
  ['Built for', [
    ['What it’s for', ['Meetings, interviews and everyday conversations', 'Interviews', 'Meeting notes after the call', 'Browser-based calls']],
    ['Desktop apps', ['Yes: macOS (Apple Silicon and Intel) and Windows', 'Varies', 'Web and mobile', 'Browser only']],
    ['Source code', ['Yes: source-available, free for personal use', 'Usually closed', 'Closed', 'Varies']],
  ]],
];

const VS = [
  ['interview copilots', '$20+', 'Typical monthly price for a live interview helper.'],
  ['bot notetakers', '$10+', 'Typical price per seat, per month.'],
  ['browser extensions', '$5+', 'Typical monthly price.'],
];
const VS_ROWS = [
  ['Free option', 0],
  ['Pay once', 2],
  ['Hidden from screen share', 3],
  ['Local, offline model', 5],
];

function CompareMobile() {
  const [vs, setVs] = useState(0);
  const flat = ROWS.flatMap(([, rows]) => rows);
  return (
    <div className="vs-wrap">
      <div className="vs-tabs" role="tablist" aria-label="Compare MocoCue with">
        {VS.map(([n], i) => (
          <button key={n} type="button" role="tab" aria-selected={vs === i} className={vs === i ? 'on' : ''} onClick={() => setVs(i)}>
            vs {n}
          </button>
        ))}
      </div>
      <table className="vs-table">
        <thead>
          <tr>
            <th />
            <th className="vs-us">
              <span>MocoCue</span>
              <b>
                $8<small>/mo</small>
              </b>
              <em>Hosted, billed monthly. Free with your own keys.</em>
            </th>
            <th>
              <span className="vs-cap">{VS[vs][0]}</span>
              <b>
                {VS[vs][1]}
                <small>/mo</small>
              </b>
              <em>{VS[vs][2]}</em>
            </th>
          </tr>
        </thead>
        <tbody>
          {VS_ROWS.map(([label, idx]) => {
            const cells = flat[idx][1];
            const us = cells[0].split(': ');
            return (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td className="vs-us">
                  <span className="vs-yes">
                    <Check size={10} sw={3} />
                  </span>
                  {us[1] || us[0]}
                </td>
                <td>
                  <span className="vs-dash">–</span>
                  {cells[vs + 1]}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Compare() {
  return (
    <section className="psec psec-compare">
      <div className="wrap-1440">
        <h2 className="p-h2">How MocoCue compares.</h2>
        <p className="p-lead">The kinds of tools people usually weigh against MocoCue, compared feature by feature. Check each product for its current terms.</p>
        <CompareMobile />
        <div className="cmp-scroll reveal" tabIndex={0} role="region" aria-label="Comparison of MocoCue with other kinds of tools">
          <table className="cmp">
            <caption className="sr-only">Detailed comparison of MocoCue with other kinds of tools</caption>
            <thead>
              <tr>
                <th scope="col" className="cmp-corner">
                  Cheapest way to stay hidden, a month
                </th>
                <th scope="col" className="cmp-us">
                  <span>MocoCue</span>
                  <b>
                    $8 <small>/mo</small>
                  </b>
                  <em>Hosted, billed monthly. Free with your own keys.</em>
                </th>
                {[
                  ['Interview copilots', '$20+', 'Typical monthly price.'],
                  ['Bot notetakers', '$10+', 'Per seat, per month.'],
                  ['Browser extensions', '$5+', 'Typical monthly price.'],
                ].map(([n, v, e]) => (
                  <th scope="col" key={n}>
                    <span>{n}</span>
                    <b>
                      {v} <small>/mo</small>
                    </b>
                    <em>{e}</em>
                  </th>
                ))}
              </tr>
            </thead>
            {ROWS.map(([group, rows]) => (
              <tbody key={group}>
                <tr className="cmp-group">
                  <th colSpan={5} scope="colgroup">
                    {group}
                  </th>
                </tr>
                {rows.map(([label, cells]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {cells.map((c, i) => {
                      const [head, ...rest] = c.split(': ');
                      const tone = /^Yes/.test(head) ? 'yes' : /^No/.test(head) ? 'no' : /^Partly|^Rarely|^Sometimes|^Varies|^Usually/.test(head) ? 'part' : '';
                      return (
                        <td key={i} className={i === 0 ? 'cmp-us-cell' : ''}>
                          {rest.length ? (
                            <>
                              <span className={`cmp-tag ${tone}`}>{head}</span> {rest.join(': ')}
                            </>
                          ) : (
                            <span className={`cmp-tag ${tone}`}>{head}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        <p className="cmp-foot">Ranges describe each kind of tool in general, not one product. Prices change, so check each site for current ones.</p>
      </div>
    </section>
  );
}

const PRO = [
  ['Modes Manager', 'Nine built-in modes, from Technical Interview to Sales and Lecture, or one you make yourself. Give any mode your own files and it answers from them.'],
  ['Profile Intelligence', 'Reads your resume and the job description, so every answer draws on what you have done and what the role needs.'],
  ['Project Intel', 'Add your public repositories. MocoCue reads each one before the interview, so answers about your work are specific.'],
  ['Auto Answer', 'Answers the questions meant for you without a key press, by noticing when the other person has finished asking.'],
  ['Diagrams', 'Any diagram, drawn inside MocoCue: flowcharts, sequences, architectures and timelines.'],
  ['Negotiation Assistance', 'Live salary coaching with counters and anchors, so you know what to say when the number comes up.'],
];

function ProIncludes() {
  const [act, setAct] = useState(0);
  return (
    <section className="psec">
      <div className="wrap-1440">
        <h2 className="p-h2 reveal">What MocoCue Pro includes.</h2>
        <p className="p-lead reveal">Included in the Pro, Max and Ultra plans, or on its own as a yearly or lifetime licence when you bring your own keys.</p>
        <ul className="pro-list">
          {PRO.map(([h, t], i) => (
            <li key={h} className={`pro-item reveal ${act === i ? 'on' : ''}`} onPointerEnter={() => setAct(i)} onFocus={() => setAct(i)} tabIndex={0}>
              <h3>{h}</h3>
              <p>{t}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PFAQ = [
  ['Is MocoCue really free?', 'Yes. Connect your own API keys, or run a local model, and pay nothing to us. You only pay your AI provider for what you use, if anything. The free version includes live answers, notes and every mode; Pro adds Profile Intelligence, Auto Answer and the other features listed above.'],
  ['What’s the difference between my own keys and a hosted plan?', 'With your own keys you choose the provider and pay it directly. With a hosted plan we run the AI, transcription and search for you, so there is nothing to set up.'],
  ['Can I try a hosted plan first?', 'Yes. Start month to month and cancel whenever you like, or try the hourly option for a single interview day.'],
  ['Can I cancel?', 'Any time, from your account. Your plan stays active until the end of the period you paid for.'],
  ['Does the lifetime licence include updates?', 'Yes. The lifetime licence includes updates to the app, with no subscription.'],
];

function PricingFaq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="psec">
      <div className="wrap-1440">
        <div className="pfaq-grid">
          <div className="pfaq-side reveal">
            <h2 className="p-h2">Questions before you pay.</h2>
            <p className="p-lead">
              Something else? Write to us at <a href="mailto:hello@mococue.ai">hello@mococue.ai</a>.
            </p>
          </div>
          <ul className="pfaq-list pfaq-plain">
            {PFAQ.map(([q, a], i) => (
              <li key={q} className="reveal-x" style={{ '--d': `${i * 50}ms` }}>
                <button type="button" className={`faq-q ${open === i ? 'on' : ''}`} aria-expanded={open === i} onClick={() => setOpen((o) => (o === i ? -1 : i))}>
                  <span className="faq-t">{q}</span>
                  <span className="faq-ic faq-plus" aria-hidden="true">
                    <Plus size={16} />
                  </span>
                </button>
                <div className={`faq-a ${open === i ? 'open' : ''}`} role="region">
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

export default function Pricing() {
  useRevealAll();
  return (
    <div className="page subpage">
      <Nav active="pricing" />
      <main className="pricing">
        <section className="psec psec-top">
          <ReededHero as="div" className="price-glass" variant="blue" />
          <div className="wrap-1440">
            <header className="p-header">
              <h1 className="p-h1 hero-in">Simple pricing.</h1>
              <p className="hero-in" style={{ '--i': 1 }}>
                Run it free on your own keys, or let us run it for you. Pick a setup and the plans below change with it.
              </p>
            </header>
            <Plans />
          </div>
        </section>
        <section className="sr-only">
            <h2>Every price on this page</h2>
            <ul>
              <li>Free, with your own keys: $0, no card required</li>
              <li>MocoCue Pro licence, yearly: $30 a year</li>
              <li>MocoCue Pro licence, lifetime: $60, one-time</li>
              <li>MocoCue API Standard: $8 a month</li>
              <li>MocoCue API Pro: $15 a month</li>
              <li>MocoCue API Max: $25 a month</li>
              <li>MocoCue API Ultra: $35 a month</li>
              <li>MocoCue API Unlimited: $45 a month</li>
            </ul>
        </section>
        <Compare />
        <ProIncludes />
        <PricingFaq />
        <div className="compare-line price-line">
          <p>
            Questions about a plan? Write to <a href="mailto:hello@mococue.ai">hello@mococue.ai</a> and we will answer within a day.
          </p>
        </div>
        <Footer />
      </main>
      <StickyDownload />
    </div>
  );
}
