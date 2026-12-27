import { useRef, useState } from 'react';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import { REPO_URL } from '../site.js';
import { Pill, StickyDownload } from '../components/ui.jsx';
import { ArrowRight, Check, Key, ChevronDown } from '../components/icons.jsx';
import { useRevealAll } from '../components/hooks.js';
import { ReededHero } from './shared.jsx';
import '../styles/pages.css';

const MAIL = 'mailto:sales@mococue.ai?subject=MocoCue%20for%20our%20team';

function SectionHead({ title, text, hidden = true }) {
  return (
    <div className="ent-head">
      <h2 className={`ent-h2 ${hidden ? 'reveal' : ''}`}>{title}</h2>
      <p className={`ent-lead ${hidden ? 'reveal' : ''}`} style={{ '--d': '80ms' }}>
        {text}
      </p>
    </div>
  );
}

const ENT_FAQ = [
  [
    'What is included in Enterprise?',
    'The same MocoCue your team would buy one seat at a time: Lifetime or Yearly licences on your own AI keys, or the hosted plans where we run the AI for you. For a group they are bought together at a price we agree with you.',
  ],
  ['How does pricing work?', 'Tell us how many seats you need and which setup suits your people. We quote the whole order before you pay anything.'],
  ['Where are our meetings stored?', 'On each person’s computer, in a local database. MocoCue has no central server for your meeting data.'],
  [
    'Does MocoCue train AI models on our data?',
    'No. With your own keys, your provider’s terms apply to what is sent to it. With a local model and on-device transcription, nothing leaves the computer.',
  ],
  ['Can we run it with no cloud at all?', 'Yes. Use a local model and on-device transcription, and MocoCue works without an account or a network connection.'],
  ['Can our security team review it?', 'Yes. The source is public, and the privacy policy lists what MocoCue collects and why.'],
  ['Which meeting apps does it work with?', 'Anything that plays sound on the computer, including Zoom, Meet and Teams. Nothing to install inside the meeting app.'],
];

function EntFaq() {
  const [open, setOpen] = useState(-1);
  const hoverAt = useRef(0);
  return (
    <ul className="pfaq-list">
      {ENT_FAQ.map(([q, a], i) => (
        <li key={q} className="reveal-x" style={{ '--d': `${i * 50}ms` }}>
          <button
            type="button"
            className={`faq-q ${open === i ? 'on' : ''}`}
            aria-expanded={open === i}
            aria-controls={`ent-a-${i}`}
            onClick={() => setOpen((o) => (o === i && Date.now() - hoverAt.current > 700 ? -1 : i))}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'mouse') return;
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
          <div id={`ent-a-${i}`} role="region" className={`faq-a ${open === i ? 'open' : ''}`}>
            <div className="faq-a-inner">
              <p>{a}</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Enterprise() {
  useRevealAll();
  return (
    <div className="page subpage">
      <Nav active="enterprise" />
      <main className="ent">
        <ReededHero className="ent-hero" variant="violet">
          <div className="ent-hero-in">
            <h1 className="serif-h1 hero-in" style={{ '--i': 0 }}>
              MocoCue for
              <br />
              Enterprise
            </h1>
            <p className="ent-hero-p hero-in" style={{ '--i': 1 }}>
              Meeting AI that stays on each computer. Your company’s AI account or none at all, code your security team can read, and one order for every seat.
            </p>
            <div className="hero-in" style={{ '--i': 2 }}>
              <Pill href={MAIL} className="ent-hero-cta">
                Write to us
              </Pill>
            </div>
          </div>
        </ReededHero>

        <section className="ent-sec ent-steps-sec">
          <SectionHead hidden={false} title={<>One email,<br />every seat.</>} text="One team or the whole company: buy the licences together, at one price for the order, and hand them out yourself." />
          <ol className="ent-steps">
            <li>
              <div className="mock">
                <div className="mock-in mail-mock">
                  <p className="mm-to">
                    <span>To</span> sales@mococue.ai
                  </p>
                  <p className="mm-subj">MocoCue for our team</p>
                  <dl>
                    <dt>Who we are</dt>
                    <dd>Northwind, a sales team</dd>
                    <dt>Who uses it</dt>
                    <dd>Everyone on the team</dd>
                    <dt>Seats</dt>
                    <dd>About 40</dd>
                    <dt className="fade">Setup</dt>
                    <dd className="fade">
                      Own AI keys, Lifetime<i className="ov-caret" />
                    </dd>
                  </dl>
                </div>
              </div>
              <p className="step-k">Step 1</p>
              <h3 className="step-h">Write to us</h3>
              <p className="step-p">
                <b>Who it is for, how many seats.</b> Tell us who will use MocoCue, roughly how many seats you need, and which setup suits them: Lifetime or Yearly
                licences on your own AI keys, or a hosted plan.
              </p>
            </li>
            <li>
              <div className="mock">
                <div className="mock-in quote-mock">
                  <p className="qm-row">
                    <span>Own keys, Lifetime</span>
                    <b>
                      40 <small>seats</small>
                    </b>
                  </p>
                  <p className="qm-row">
                    <span>Your AI</span>
                    <b>
                      Your provider <small>your account</small>
                    </b>
                  </p>
                  <p className="qm-ok">
                    <Check size={11} /> One price for the whole order, agreed with you
                  </p>
                </div>
              </div>
              <p className="step-k">Step 2</p>
              <h3 className="step-h">Get one quote</h3>
              <p className="step-p">
                <b>Priced before you pay.</b> We price the whole order at once and send you the figure before you pay anything. One price for the order, agreed
                with you.
              </p>
            </li>
            <li>
              <div className="mock">
                <ul className="mock-in seats-mock">
                  {[
                    ['A', 'Avery, Sales'],
                    ['B', 'Ben, Sales'],
                    ['C', 'Chloe, Support'],
                    ['D', 'Dev, Research'],
                  ].map(([l, n], i) => (
                    <li key={n}>
                      <span className={`sm-av a${i}`}>{l}</span>
                      <span className="sm-n">{n}</span>
                      <span className="sm-ok">
                        <Key size={9} /> Licensed
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="step-k">Step 3</p>
              <h3 className="step-h">Hand them out</h3>
              <p className="step-p">
                <b>One licence per person.</b> Give each person their licence. They enter it in MocoCue’s Settings, and their meetings stay on their own computer.
              </p>
            </li>
            <li className="ent-ask">
              <p>Want a price for your team?</p>
              <a href={MAIL} className="white-pill">
                Write to us
                <i>
                  <ArrowRight size={13} sw={2.4} />
                </i>
              </a>
            </li>
          </ol>
        </section>

        <section className="ent-sec">
          <SectionHead title={<>A track record<br />in the open.</>} text="Sample figures for the app your team would install. Replace them with your own." />
          <ul className="ent-stats">
            {[
              ['Downloads', '120K+', 'Of the app for macOS and Windows.'],
              ['Stars on GitHub', '2,914', 'On the public source code your security team can read.'],
              ['Users', '41K+', 'People who bring MocoCue to their meetings.'],
              ['Security breaches', '0', 'Meetings stay on each person’s computer.'],
            ].map(([k, v, d], i) => (
              <li key={k} className="ent-stat reveal" style={{ '--d': `${i * 70}ms` }}>
                <p className="es-k">{k}</p>
                <p className="es-v">{v}</p>
                <p className="es-d">{d}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="ent-sec">
          <div className="ent-it reveal">
            <div className="ent-it-left">
              <h2>Built to pass IT and legal.</h2>
              <p>MocoCue keeps every call on the computer it happened on and lets you decide where the AI runs.</p>
            </div>
            <dl className="ent-it-list">
              {[
                ['Meetings and notes', 'A local database on each computer.', 'Never synced to a server.'],
                ['AI', 'OpenAI, Anthropic, Gemini, Groq, OpenRouter.', 'Or your own endpoint.'],
                ['Offline', 'A local model through Ollama.', 'Or your own local server.'],
                ['Transcription', 'On the device.', 'Or a cloud provider you choose.'],
                ['In the call', 'No bot.', 'Just the computer’s own audio.'],
                ['Keys', 'Encrypted by the system.', 'Cleared from memory on quit.'],
                ['Platforms', 'macOS 12+, Windows 10 and 11.', 'Apple Silicon and Intel Macs.'],
                ['Source', 'Public on GitHub.', 'Every line, for your security team to read.'],
              ].map(([k, a, b]) => (
                <div key={k} className="it-row">
                  <dt>{k}</dt>
                  <dd>
                    {k === 'Source' ? <a href={REPO_URL}>{a}</a> : a} <span>{b}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="ent-sec">
          <div className="pfaq-grid">
            <div className="pfaq-side reveal">
              <h2 className="pfaq-h2">Questions</h2>
              <p className="faq-hint">Hover a question, or tap it, to read the answer.</p>
              <p className="faq-meta">
                Anything else? <a href={MAIL}>Write to us.</a>
              </p>
            </div>
            <EntFaq />
          </div>
        </section>

        <section className="ent-sec">
          <div className="ent-bring reveal">
            <div className="eb-left">
              <h2 className="serif-h2">
                Bring MocoCue
                <br />
                to your team
              </h2>
              <p>
                Write to us about your people and how many seats you need, from one team to the whole company. The email opens with the questions we will ask.
              </p>
            </div>
            <div className="eb-right">
              <div className="eb-card">
                <div className="eb-card-top">
                  <p className="eb-pro">Pro</p>
                  <p className="eb-for">For your whole team</p>
                  <span className="eb-chip">Your team</span>
                </div>
                <div className="eb-price">
                  <span>Pricing</span>
                  <b>Custom</b>
                </div>
              </div>
              <p className="eb-desc">The full MocoCue Pro app plus AI usage for daily work.</p>
              <ul className="eb-list">
                {['Daily professional AI usage', 'Regular meeting transcription', 'Frequent web searches', 'MocoCue Pro features'].map((t) => (
                  <li key={t}>
                    <Check size={12} /> {t}
                  </li>
                ))}
              </ul>
              <Pill href={MAIL} className="eb-cta">
                Write to us
              </Pill>
            </div>
          </div>
        </section>
        <Footer />
      </main>
      <StickyDownload />
    </div>
  );
}
