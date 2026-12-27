// Copy for the MocoCue AI home page. Only claim what is true: no made-up reviews, users or numbers.

export const HERO_SCRIPT = [
  {
    q: 'How would you design a rate limiter?',
    a: "I'd give each user a token bucket kept in Redis, so every server reads the same count. A request spends one token and tokens refill at a steady rate, which allows short bursts but limits sustained load. If Redis fails I'd fall back to a per-server limit, so real users are never blocked.",
  },
  {
    q: 'Tell me about a time you failed.',
    a: 'Early in my first job I shipped a database migration without a rollback plan. It locked a busy table for six minutes. I wrote the incident review myself, added a dry-run step to our deploys, and we never had that outage again.',
  },
  {
    q: 'Why do you want this role?',
    a: "Because it sits where I've done my best work: reliability for a product people depend on every day. I want to own that end to end, and your team is solving it at a scale I haven't seen yet.",
  },
];

export const COMPAT = [
  ['Zoom', 'zoom'],
  ['Slack', 'slack'],
  ['Webex', 'webex'],
  ['Microsoft Teams', 'teams'],
  ['Google Meet', 'meet'],
  ['Discord', 'discord'],
];

export const FEATURES_NAV = ['Auto Answer', 'Meeting Notes', 'Stealth Mode', 'Profile Intelligence'];

export const MODES = [
  {
    name: 'General',
    tag: 'Everyday',
    bullets: ['Plain answers', 'Short summaries', 'Follow-up ideas'],
    prompt: 'Answer what was just asked in two or three clear sentences, then offer one useful follow-up the person could raise next.',
  },
  {
    name: 'Technical Interview',
    tag: 'Interview',
    bullets: ['Structured answers', 'Edge cases', 'Reasoning before code'],
    prompt: 'Lay out every answer as: the problem, my approach, edge cases, then time and space complexity. Never show code before explaining the reasoning behind it.',
  },
  {
    name: 'Sales Mode',
    tag: 'Sales',
    bullets: ['Budget cues', 'Objection tracking', 'Suggested closes'],
    prompt: 'Watch for buying signals: budget hints, pain points and objections. Suggest the next step and a natural close while the prospect is still on the call.',
  },
  {
    name: 'Recruiting',
    tag: 'Hiring',
    bullets: ['Probing questions', 'Signal vs. noise', 'Scorecard notes'],
    prompt: 'Suggest one sharp follow-up for every claim the candidate makes, and keep running notes against the role scorecard.',
  },
  {
    name: 'Looking for Work',
    tag: 'Job search',
    bullets: ['Your story', 'Salary talk', 'Questions to ask'],
    prompt: 'Tie every answer back to my resume and the job description. When pay comes up, give a confident range backed by what I have shipped.',
  },
  {
    name: 'Team Meet',
    tag: 'Meetings',
    bullets: ['Decisions', 'Owners', 'Open questions'],
    prompt: 'Track every decision, who owns it and the deadline. Flag anything left unresolved before the meeting ends.',
  },
  {
    name: 'Lecture Mode',
    tag: 'Learning',
    bullets: ['Key ideas', 'Definitions', 'Exam hints'],
    prompt: 'Capture each key idea with a one-line definition and an example, and mark anything the lecturer says will be on the exam.',
  },
  {
    name: 'Seminar',
    tag: 'Discussion',
    bullets: ['Arguments', 'Counterpoints', 'Good questions'],
    prompt: 'Summarise each speaker’s argument in a sentence, suggest a fair counterpoint, and propose one thoughtful question to ask.',
  },
  {
    name: 'Call Center',
    tag: 'Support',
    bullets: ['Customer mood', 'Policy answers', 'Next best action'],
    prompt: 'Read the customer’s mood, pull the right policy answer, and suggest the next best action in plain, friendly words.',
  },
];

export const FAQ = [
  [
    'What is MocoCue?',
    'MocoCue AI is a desktop assistant for interviews and meetings that runs on your own computer, on macOS 12+ and Windows 10/11. It listens to the call, suggests answers live in a private overlay, and writes your notes when the call ends. Use it free with your own AI keys or a local model.',
  ],
  [
    'Is MocoCue really free?',
    'Yes, for personal use. Run a local model at no cost, or bring your own API keys and pay that provider directly.',
  ],
  [
    'Does MocoCue work with Zoom, Teams, and Google Meet?',
    'Yes. MocoCue listens to your computer’s audio, so it works with Zoom, Microsoft Teams, Google Meet, Slack, Discord and any other desktop app that plays the call.',
  ],
  [
    'Is my data safe?',
    'Your meetings and notes are saved on your own computer, and your provider keys are encrypted. Live audio goes to the speech provider you choose, and questions go to the AI provider you choose, unless you use local models. Some usage data goes to Natively, whose app this one is based on; you can turn that off. The privacy policy has the details.',
  ],
  [
    'Can I use it for technical interviews?',
    'MocoCue helps in any professional conversation. You are responsible for following your company’s policies and each interview’s rules.',
  ],
  [
    'Can other people see it when I share my screen?',
    'It never joins the call as a bot. With Undetectable on, it asks your system to leave its windows out of screen shares, which works in most apps but is not a promise. Hiding a window does not make using it allowed, so follow the rules of your meeting, interview or exam.',
  ],
  [
    'Which platforms does it support?',
    'macOS 12+ (Apple Silicon and Intel) and Windows 10/11. It works with every meeting app that runs on your computer.',
  ],
  [
    'Can I use it with headphones?',
    'Yes. MocoCue captures the audio inside your computer, so speakers, wired headphones and Bluetooth headsets all work.',
  ],
  [
    'How is this different from Otter or Fireflies?',
    'Those tools usually send a bot into the call. MocoCue never does: it listens on your own machine, nothing appears in the participant list, and it helps while the call is running, not only afterwards.',
  ],
];
