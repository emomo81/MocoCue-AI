# Changelog

## [3.4.1] - 2027-01-01

### Changed

* **New demo video** — "Watch a 2-minute demo" on the Welcome screen, the demo card and Settings › Setup & Help open the new guide on the website's demo page instead of the 9-minute YouTube film. The first-run guide's practice meeting still plays that film.

## [3.4.0] - 2026-12-31

The 3.3.x name is gone: the app, the extension, the license and the legal pages say MocoCue AI only, and every file, stored key and identifier was renamed with it.

### Changed

* **Old brand removed everywhere** — UI copy, comments, docs, release notes, license name and website pages; the Companion folder, icon set, installer, database file, environment variables and settings keys were renamed.
* **Free testing credit for new installs** — an empty profile is seeded with a pre-configured Arena provider (OpenAI-compatible, the Active Model), capped at **50 answers per install**; the 51st answer is a message pointing to WhatsApp +250 792 951 752 and Settings › AI Providers for your own key. Existing installs are untouched.
* **Legal pages on the site** — Terms & Conditions and Refund Policy are published at `/termsandconditions/` and `/refundpolicy/`; the site footer and Terms of use link to them.

### Fixed

* **Upgrades keep their data** — an existing 3.3.3 profile is adopted on first launch: the database (and its WAL sidecars), the donation store, `settings.json` keys, encrypted credential keys and the stored provider id, plus the renderer's localStorage keys.

## [3.3.2] - 2026-12-19

Answers that wait for the question: Auto Answer that decides first on a sharper model, earlier answers that stay, your own AI first, and WeChat Pay in China. Full notes: [v3.3.2](https://www.google.com/search?q=docs/releases/v3.3.2.md).

### Added

* **Auto Answer decides first** — Auto Answer no longer drafts an answer while the decider is still ruling or on interim speech; it starts the answer when a "yes" verdict is held to the end of the turn. Replayed on 8 recorded interviews and calls (89 questions): as many answers shown, and none written from an unfinished question.
* **Auto Answer model in the background** — the on-device decider (~151 MB) installs in the background for a Pro licence or an accepted MocoCue AI API key, never during a meeting, and stops after two meeting cancels in a run; a free trial can install it from Settings. A Remove made before 2026-12-12 is respected.
* **Decider student v6** — the on-device Auto Answer model (2026.12.18-student-v6), the same recipe as v5 on 2,363 more cleaned shared meetings, every label by Claude Opus 5.5. Held-out test against v5: right 83.1% vs 78.9%, real questions caught 934 vs 841 of 1,117, decided alone 66% vs 63% with 80 costly mistakes vs 92; gold 33 of 34 questions caught vs 29, 152 of 187 decided alone vs 136. Cut-offs answer 0.84, silent 0.61, wait 0.775, fitted on calib only. Same size and speed.
* **Still in a meeting?** — an OS notification with a Keep listening button comes with the one-minute notice before the silence stop. Never while Undetectable or a disguise is on.
* **Earlier answers stay** — a question asked in the overlay while an earlier one is still being answered no longer aborts it; both stream, and the overlay keeps following the newest answer when earlier content changes height.
* **MocoCue AI as backup** — a switch in AI Providers. Off, MocoCue AI's own AI never answers for you; on, it answers only when your own AI cannot. Your other own providers back up a slow or failing Active Model before MocoCue AI, for answers, screenshots, Codex and Antigravity.
* **Meeting notes on your own model** — your own provider writes meeting notes when it takes at least 64k tokens of input and output, OpenCode included; a failing own model waits behind MocoCue AI for 10 minutes instead of stalling the notes.
* **One-time WeChat Pay plans** — for buyers who look like they are in mainland China (time zone, Simplified Chinese, or a China internet address from mococue.ai/geo), each monthly plan offers a one-time 30 days and Pro Yearly a one-time year, beside the subscription. Dodo offers WeChat Pay for one-time payments only.
* **Hide Dock icon (macOS)** — hides the Dock tile alone, without Undetectable. Settings → General → Show advanced settings (#786).
* **Português (Brasil)** — Brazilian Portuguese in the language picker.
* **Crash and speech reports** — process_gone when a renderer, GPU or helper process dies, speech_failed when live transcription stops (fixed causes only, never the provider's message), and Auto Answer and transcript line counts on meeting_ended. Only while Usage statistics is on.
* **Diagnostics through our server** — installed copies send error diagnostics (error type, code and bundle file:line, never the message) to mococue-api, which forwards them to Axiom, Sentry and PostHog; only while Usage statistics is on, held during meetings, kept at most 13 months. PRIVACY.md §3.2.2.
* **Switch report** — when the MocoCue AI key switch moves your settings to MocoCue AI API, puts them back, or holds back (a meeting is running, the key was refused, no answer), the app now sends one anonymous count of that decision with yes/no flags for which settings moved. No setting value, key or provider name is sent.
* **Review email** — the review card takes an optional email address from someone with no MocoCue AI key or Pro licence, so a reply can reach them; checked and capped at 254 characters.
* **Per-answer and per-meeting diagnostics** — under Usage statistics (on by default): one answer_finished event per answer (which AI answered, how fast, how it ended, a failed chain names the last AI really asked), meeting_audio per channel (how much sound was heard and by which engine), settings changes, window trouble, refused shortcuts, permission, licence and update results, renderer errors, and memory and CPU as one summary per meeting and per run. Every event carries a launch id, meeting id and sequence number; one enforced catalogue says which fields each event may hold; error text is scrubbed (codes plus cleaned messages, never what was said, typed or seen). An AI the user runs never sends its own error text or the name the user gave it.
* **Device and licence on requests** — requests to mococue-api carry the device id and, for a Pro licence, a licence header so the server logs which customer a request came from (by internal id; never the raw key on a log line). Not under Usage statistics; PRIVACY.md updated 18 December 2026.
* **Cohere Transcribe 2 and Transcribe 2 Nano, on this computer** — two new local speech models in Settings › Audio. Both cover 14 languages (Arabic, Chinese, Dutch, English, French, German, Greek, Italian, Japanese, Korean, Polish, Portuguese, Spanish, Vietnamese) and detect the language when it is set to Auto Detect. Nano is a 790 MB download and transcribes a 10 second clip in under a second on an Apple M4; Transcribe 2 is 2.2 GB, slower, and the more accurate of the two. Interim text in Japanese and Chinese from the local models is now shown up to the last character two passes agree on; before, one differing character held the whole line back.
* **One copy for both channels** — a switch in Settings › Audio › Speech Engine, shown when both channels use the same Cohere Transcribe model, and off by default. Microphone and system audio then share one loaded copy of the model, which saves about 0.5 GB of memory with Nano and 1 GB with Transcribe 2. When both sides talk at once, the second transcript arrives later. With the switch on, the copy is given back a minute after a meeting ends, so the memory is free between meetings; a meeting started within that minute uses the copy that is still loaded, and a later one loads the model again.
* **Cohere Transcribe settings in five more languages** — the new switch and the model family line are translated into Russian, Chinese, Japanese, Spanish and Portuguese.
* **Your key after checkout** — back in the app after opening a checkout, a card that looks like the one in your key email takes the key right there. Shown once per checkout, and not when the purchase goes onto the key already saved.

### Changed

* **Background model retries** — trial and install credentials use at most 2 of their 3 daily download links in the background; a 429 waits for its Retry-After instead of counting as a failed try; disk and folder errors (full, read-only, no permission, busy) end the retries; the final rename waits out a Windows lock for up to 5 seconds.
* **Auto Answer model updates** — after an app update the older download keeps deciding until the new version is installed, when it reads the same input (model id, labels, token room, lengths, tokenizer) on this machine's runtime; then it is removed (a folder Windows still holds open goes at the next launch). The new one downloads in the background for the usual users and for a trial user who had the older one. A failed or interrupted background download tries again after 1, 5, 15, 30 and 60 minutes, at most six tries a run, each re-checking the meeting and Remove rules; a retry within 10 minutes reuses its download links, and the daily download cap ends the retries for the run.
* **Technical Interview** — on a problem missing a detail, the answer is one or two clarifying questions; the interviewer's reply then brings the full solution, tied back to the problem. A reply is only what the interviewer says after the questions appear.
* **Prompt size** — the part of the prompt that changes every turn is about 30% smaller, and the "only the user knows" section rides in the cached system prompt.
* **Auto Answer drafts** — no drafting ahead after a run nobody saw, no drafts on interim speech while Auto Answer is off, and a draft's claim check runs only if it is adopted.
* **General mode** — an answer to a heard question stops once it has answered.

### Improved

* **Meeting notes** — 5.6 model calls for a typical meeting instead of 6.6, with 21% fewer input and 26% fewer output tokens; the notes are sent once in the polish, title and follow-up calls.
* **Antigravity** — Gemini 4 and Gemini 3.8 Flash listed, safe catalog aliases, and account verification in the app.
* **macOS installer** — the disk image opens on a "drag MocoCue AI to Applications" window.
* **Checkout from Russia, Belarus and Ukraine** — Dodo does not accept them as billing countries. Someone whose time zone or internet address is there, and who comes back to MocoCue AI after opening a checkout, is asked whether the payment failed and given support@mococue.ai. The country is named only when the internet address says it. Not shown during a meeting, nor again after "No, it worked".

### Fixed

* **Silent meetings under Undetectable** — the silence stop was off under Undetectable, so a meeting with no call app could run until the app quit. It now stops after 30 minutes (or the longer setting) with the same notice, and quietly: the launcher stays hidden.
* **Real-time prompt** — cautions, prohibitions, conditions and permissions are no longer read as their opposite or as a binding request ("Avoid overly brief responses." forced detailed answers, #855).
* **Speech logs** — a REST speech chunk that produced no transcript logs why (silence, dropped segments, a prompt echo), never the words (#852).
* **Codex models with a ChatGPT sign-in** — the Codex model list now comes live from ChatGPT when you are signed in through MocoCue AI (or through `codex login` with Codex turned on), instead of the four built-in presets for anyone without the Codex CLI. It falls back to the CLI's cached list, then to the presets (#837).
* **White window after leaving Undetectable (Windows)** — switching from Undetectable back to Detectable no longer leaves a blank white window on screen that could not be clicked, moved or closed (#847).
* **Click-through** — the exit key stays live with global shortcuts off, and click-through is refused when its exit shortcut cannot fire; the refusal names another app only on Windows.
* **Overlay** — concurrent answers, diagrams of any size, voice Stop and spoken-question routing.
* **Speech-to-text** — rebuilt when the MocoCue AI key changes, and when a Groq or OpenAI speech key is saved; an ended trial no longer leaves speech dialling with no credentials.
* **MocoCue AI plans** — an upgrade on the same key ends the "no credit" block at once; a paused Pro pack says why, and Fast Response no longer pauses it.
* **Claude** — a reply that ends with no answer (refusal, or thinking that used up max_tokens) falls back instead of returning empty.
* **Stale model id** — every reader of a leftover model id behind an Ollama, custom or cURL pick now follows the selection.
* **Meeting notes** — a failed custom endpoint's error sentence is never saved as the notes.
* **Calculation notice** — kept for pay sums from the job description and price comparisons from an uploaded sheet.
* **Typed chat** — a typed coding answer is checked against the mode its prompt was built with.
* **Technical Interview, two code reviews** — the end of the problem heard just after the questions appear is not read as the reply; "Do you want me to return the indices or the values?" and a sentence naming the options being weighed count as clarifying questions; a regenerated answer after a non-answer ends the questions state; an adopted Auto Answer draft records the questions from its first paint, in the mode it was built in.
* **Checkout link** — the one-time link names WeChat Pay only; Dodo offers Alipay (AlipayHK) only for Hong Kong.

## [3.3.1] - 2026-12-07

Pro on your own keys: Project Intel with a Pro licence, Profile Intelligence on every AI provider, the Unlimited plan, and Keep running when closed. Full notes: [v3.3.1](https://www.google.com/search?q=docs/releases/v3.3.1.md).

### Added

* **Project Intel with a Pro licence** — the app sends the Pro licence beside or instead of the MocoCue AI key, and mococue-api confirms it, so Pro buyers with their own model keys can build repository briefs. Repos left waiting on 3.3.0 are tried again at the next launch, and the free trial builds them under a daily cap per trial.
* **Unlimited plan** — $45 a month or $450 a year, a fifth card on Settings → Plans & Billing (Monthly and Yearly) with its own periwinkle band. All-day meetings and AI under the fair use policy, one meeting at a time; no hours on the card. It includes Pro, and its daily limit has its own "Daily Limit Reached" message.
* **Keep running when closed** — Windows and Linux, Settings → General, off by default. With it on, closing the launcher in Undetectable mode hides MocoCue AI, but only while the Toggle Visibility shortcut is registered; otherwise it still quits, so nothing invisible is left without a tray. Dev builds always quit (#831).
* **"Where did you find us?"** — a one-tap card in an install's first 7 days, after the onboarding cards, never during a meeting, only while Usage statistics is on.
* **"What's stopping you?"** — a one-tap card after a checkout opened without a paid plan, at most once every 14 days and 3 times in all; it waits until the plan is known.

### Changed

* **Review card** — opens only right after a meeting ends, once five meetings are saved (the demo meeting does not count). Five stars may be sent without a note; one to four stars need one, and the main process refuses a low rating with no note.
* **Plan allowances** — the trial modal and the upgrade toaster say Pro 2.5x, Max 4x and Ultra 8x Standard.
* **Christmas sale** — the Yearly and Lifetime pill reads "Christmas −24%" from 3 December, same prices.
* **Profile Intelligence Pro page** — its bottom-left card is Project Intel instead of Talking Points.

### Improved

* **Yearly prices** — "Save 17%" beside the monthly share and "2 months free" beside the yearly price, each fading with its face; Hourly's prices roll in slot by slot.
* **Auto Answer help** — Help lists the three steps (the on-device model decides, the Background Model checks, the Active Model answers unless Fast Response Mode is on), and the AI Providers caption matches, in es/ja/ru/zh too.

### Fixed

* **Profile Intelligence** — runs on OpenRouter, NVIDIA NIM, LiteLLM, 9Router, Sidrune, OpenCode and Groq keys instead of "No reasoning model available"; a last rung runs the selected model on its own provider.
* **Project Intel** — ready briefs reach answers only with Pro or the trial and Profile Intelligence switched on, like the résumé and job description.
* **Screenshots** — a PNG or JPEG no encoder can read is counted in images_failed instead of being sent raw, so the spoken question is still answered; Direct Assist reports it as an invalid attachment.
* **Overlay** — the answer no longer jumps 6px when it finishes streaming.
* **Licence** — Activate's "subscription not active" error links mococue.ai/pricing.
* **Plans** — Yearly's price row no longer wraps, and Ultra's blurb fits two lines.
* **Pro pages** — a hovered card's shadow on the Profile Intelligence and Modes gates fades out instead of stopping in a line.

### Technical

* mococue-api at 24db552, premium at 52a41bc.
* Funnel: plan card attention on Plans & Billing, the purchase question with the stored last checkout, and found_us (PRIVACY.md updated).
* Three Windows-only test hangs fixed; the Vite dev server no longer watches dev:agent's userData.

## [3.2.1] - Unreleased

One MocoCue AI key runs everything: AI, speech, reranker, embeddings and search move to MocoCue AI API, plus a diagnostic report option, cleaner local speech, a trial that starts on more machines, and Pro on Windows. Draft notes: [v3.2.1](https://www.google.com/search?q=docs/releases/v3.2.1.md).

### Changed

* **One MocoCue AI key** — entering a MocoCue AI key, for a pack or a monthly, yearly or Standard plan, moves the AI model, speech-to-text, the reranker, pinned embeddings and web search to MocoCue AI API (#767). A pack gives Pro only while the AI and speech use MocoCue AI API, so this is what makes a pack work on a setup with its own keys.
* **Existing customers are switched on update** — anyone who already has a MocoCue AI key and uses their own AI, speech, reranker or embedding provider is switched to MocoCue AI API the first time 3.2.1 starts, once per key. Their own keys stay saved. Clearing the MocoCue AI key, or the server refusing it, puts their settings back, and a pack that ends puts back what it moved. A plan key is checked with the server first, an allowance already used up stays where it is, and the switch waits for a running meeting to end.
* **What this costs** — someone who pinned an embedding provider has their notes re-indexed once on MocoCue AI, and again if their settings are put back. The reranker and embeddings stay on the device when Settings keep reference files local.
* **Web search** — with a MocoCue AI key, searches use MocoCue AI API first and your own Tavily key answers once the plan's research runs out. Without a key, Tavily still comes first.

### Added

* **Send diagnostic report** — when MocoCue AI can't reach its servers it says why and offers an opt-in report with a masked log tail, in Settings → MocoCue AI API (#763).
* **Connection help** — the app works out the likely cause of a failed connection and tells you what to try.

### Improved

* **Held pack keys** — a pack key you already hold is used first and your plan carries on afterwards (#761). A pack's Pro goes with its key, and yearly plans move up in place.
* **Pro licence box** — a pack key pasted there is saved as your MocoCue AI key so the AI uses it too. A second, different pack key while one is in use is refused with a message and your current licence stays.
* **Trial start** — when the native module can't give a device ID, it is read from the system (macOS ioreg, Windows registry MachineGuid, Linux machine-id) and gives the same ID, so the free trial starts on machines where it was refused (#768).
* **Crash details** — the report says where a run crashed, how far startup got and what it last did.
* **Yearly prices** — the yearly price on plan cards takes turns with the monthly one, and every plan card is as tall as the packs (#756).
* **Auto Answer sharing** — the consent text says typed chat and AI answers are shared along with transcripts.

### Fixed

* **Windows Pro** — Pro activates on Windows: the app trusts only usable roots from the system certificate store (#759, #760).
* **Local speech** — Auto Detect no longer returns empty or gibberish text in Spanish, French, German or Hindi, invented phrases such as "Thanks for watching!" and sound labels are dropped, and Whisper's silence checks now run (#764).
* **Windows taskbar** — shows the MocoCue AI or disguise icon, not Electron's default (#762).
* **Network errors** — a failed Pro or licence request says why, instead of only "fetch failed".
* **Search embedder** — picks up a new MocoCue AI key as soon as you change it (#757).
* **Launcher** — the search box no longer opens by itself when ⌘B brings the window back.
* **Funnel counts** — answer-button presses are counted by what came back, so silent answers show up in the funnel report.

## [3.2.0] - 2026-11-15

Eleven days of work since v3.1.0: a guided first run, a smarter Auto Answer, faster screenshot answers, Answer length, every answer on your phone, and MocoCue AI plans by the month, the year or the hour. Full notes: [v3.2.0](https://www.google.com/search?q=docs/releases/v3.2.0.md).

### Added

* **First-run guide** — new users walk through two short meetings (overlay, then notepad), their notes, and plans or keys, in five languages. The first meeting plays a demo film and Stop waits 30 s. Shown only to first users; Settings → Setup & Help → Show the guide again runs it for anyone.
* **Smarter Auto Answer** — an on-device model decides which questions are meant for you. Its settings are in Settings → Intelligence (the switch stays in General), with a card the first time you turn it on and one when you stop sharing.
* **Answer length** — Shorter, Smart or Longer answers, one setting in Settings → Overlay for every mode. Shorter and Longer are Pro.
* **Every answer on your phone** — each overlay answer (buttons, Auto Answer, Direct Assist, spoken follow-ups) streams word by word to the paired phone.
* **Screenshot question** — choose what a screenshot asks when you type nothing, in Settings → Overlay (#726).
* **Newer speech models** — BYOK Soniox stt-rt-v6 and ElevenLabs Scribe v3, and Nepali in the language picker where the provider supports it (#736).
* **Yearly plans and packs** — MocoCue AI plans can be paid yearly (two months free). One-time Light ($5, 2 hours within 2 days) and Heavy ($10, 5 hours within 5 days) packs include Pro while AI and transcription both use MocoCue AI API, with a meeting clock. Plans & Billing has an Hourly, Monthly and Yearly switch, and Unlock Pro opens a plans page inside the panel.
* **Lost your key** — "Bought a key but no email?" sends the key again, from the activation card in Plans & Billing, in English, Russian, Chinese, Japanese and Spanish.
* **Keep overlay size** — Settings → General → Advanced, on by default: the overlay keeps its size between answers.

### Changed

* **Auto Answer** is part of MocoCue AI Pro, or free when you share the transcripts of the meetings where it runs (scrubbed on your device). It now lives in the premium module.
* **Connectors** are part of MocoCue AI Pro (the free trial includes them), and Pro locks when a licence or trial ends.
* **Pro Yearly** is $30 against a struck $39 during the seasonal sale.
* **Open at login** is on by default for fresh installs.

### Improved

* **Screenshot answers** — the first word arrives in about 4 s instead of about 10 s, and screenshots are remembered in typed chat, What to answer, Code hint, Brainstorm, your own buttons and phone questions.
* **Auto Answer** — waits for announced lists and scenarios, answers back-to-back questions in one answer, never answers a bare transition, and spends fewer judge calls.
* **Live answers** — follow the Real-time prompt, skills and Cue Cards on every path, carry the source badge their evidence earns, and resolve a follow-up against the previous answer.
* **Speed** — the answer path warms up at meeting start, small talk gets no speculative answer, the claim verifier runs only with documents attached, and the question goes last so the prompt cache reuses the rest.
* **Search** — heard questions also search files with the on-device embedder.
* **Banners and cards** — one full-window card per launch, calmer meeting banners, the auto-stop warning above every other banner, and notices that wait their turn.
* **Calendar** — reminders refresh themselves and fire only when right, one offer per call.
* **Packs** — a pack that has ended says so, and the meeting resumes after a top-up.
* **Look** — lavender accent with periwinkle switches, every Settings title in Inter Semibold, darker Settings cards in dark mode, Liquid Glass Unlock Pro.

### Fixed

* **Overlay** keeps your place when an answer you didn't ask for arrives (#723).
* **Coding questions** — "show it in python" keeps the right problem (#737, #738, #739), and "Java 3" is no longer read as a language rule (#740).
* **System audio** restarts after a failed init (#729); on Windows, capture falls back to the communications output when loopback can't use the console default.
* **Speech** — speaker bleed on the mic no longer counts as the user, no silent Google fallback when the chosen provider has no key, MocoCue AI speech keeps the sentence spoken just before Stop, and questions heard around an STT outage reach Auto Answer once.
* **Local speech models** switch without a restart, and rewritten partials no longer stay on the transcript bar.
* **Timeouts** — long MocoCue AI answers get 30 s instead of 8 s; an exhausted provider chain says the providers failed, not "none set up".
* **Chat** — a question typed while an answer streams is sent, and the replaced stream's late tokens are dropped.
* **Screenshot question** field keeps spaces and reaches the overlay.
* **Interview answers** — a design problem stated over several sentences routes to a design answer (#741); an image promotes a question to code only when its words allow code (#742); a cut-off answer stays out of the conversation ring (#743); "40M deliveries" is a count, while pay sentences are still withheld (#744).
* **Privacy** — question and answer text leave the trace logs, and premium generation honours the Profile & history scope.

### Technical

* Auto Answer's on-device decider is a paid download (MocoCue AI API key or Pro), not in the repo or installer: int8 on onnxruntime 1.24.3 in a utility process (Windows x64/arm64, Apple Silicon on macOS 14+), 4-bit on onnxruntime 1.22 in a worker thread (Intel Macs, macOS 13).
* The core/premium boundary is typed and tested for drift; the source-available build knows it has no profile feature.
* Per-turn LLM call budget and per-provider circuit breaker; live judge and answer calls get priority over background compiles.
* app_run_ended telemetry records how the previous run ended.
* Native fault-injection code stays out of the shipped .node.
* Electron 43.7.7 and Node 22.13 or later, unchanged.

## [3.1.0] - 2026-11-04

Includes 3.0.0 (2026-11-01). Five weeks of work since v2.9.2: a meeting notepad, your own overlay buttons, Connectors, notes you can share as a link, follow-ups in your style, and Resume for a meeting that has ended. Full notes: [v3.1.0](https://www.google.com/search?q=docs/releases/v3.1.0.md) · [v3.0.0](https://www.google.com/search?q=docs/releases/v3.0.0.md).

### Added

* **Notepad** — type your own notes while MocoCue AI listens, with the live transcript beside them. Recipes such as What did I miss, Write tldr and List my todos run from chips or "/" in Ask, and after Stop your notes are written up line by line.
* **Resume a meeting** — record more into a meeting that has ended, and it stays one meeting. Resume is on the meeting page for overlay meetings and in the notepad for notepad meetings; at Stop the notes are rewritten over the whole meeting.
* **Chat carries on after Resume** — the overlay reopens with the meeting's earlier answers instead of starting empty.
* **Same speaker after Resume** — a voice that comes back as a new Speaker N is offered its saved name ("Same as Lars?") in one click.
* **Open a meeting in the notepad** — a notepad button on the meeting page opens the notepad on that saved meeting, with its notes.
* **Your own overlay buttons** — describe a button in plain sentences and MocoCue AI turns it into an overlay action. Pick the five the overlay shows in Settings → Overlay.
* **Connectors** — send meeting notes to Gmail, Slack, Notion, Zapier, webhooks and CRMs such as HubSpot and Salesforce, with browser sign-in and auto-send rules. In Settings → Connectors.
* **MCP server and API** — a local MCP server and API let your own tools and AI assistants read your meetings. In Settings → Connectors.
* **Share notes as a link** — a link to a meeting's notes and transcript, from the meeting's Share menu.
* **Follow-ups in your style** — a compose sheet in the meeting header writes the follow-up email in your tone, for older meetings too. Style per mode in Modes Manager.
* **Setup & Help, rebuilt** — 21 searchable guides in four groups, each with a new screen recording in dark and light, and a 9-minute setup & demo film from the Welcome screen, Setup & Help or the card on Home.
* **Edit shortcuts while stealth typing** — Ctrl/Cmd+V, A, C, X and word-by-word delete in the overlay and the notes window.
* **Click-through pill** — the click-through button opens into a pill that shows the hotkey to leave click-through.
* **Lavender overlay style** — a new look, and the Default in light and dark.
* **More speech options** — Qwen realtime speech, Indian languages in the picker, and Parakeet v2 for English. On Apple Silicon with macOS 14 or later, Parakeet runs on the Neural Engine.
* **Shared screens** (off by default) — what someone shares in Zoom or Teams is described in the notes. In Settings → Calendar.
* **Attendee details** (opt-in) — look up attendees' title and company. In Settings → Connectors.
* **Web search in chat** — typed chat can look something up and show its sources. Live answers never search.

### Improved

* **Meeting apps** — MocoCue AI reads Zoom and Teams for the meeting ID, who is on the call and whether you are muted, follows the meeting app's microphone, and detects more meeting apps.
* **Room speakers** — people sharing one microphone are told apart on MocoCue AI, Deepgram and Soniox speech.
* **Model lists** — each provider's models are fetched live.
* **Screenshots** — screenshots and page captures are remembered across hotkeys, quick actions and typed chat, and images can be pasted or dropped into the overlay.
* **Long meetings** — the whole transcript is kept and no AI answer is lost.
* **Meeting notes** — a short meeting title, the meeting app and the people on the call; an empty model reply is no longer saved as a summary; notes fade under the pinned header.
* **Compare** — picking a winner deletes the losing version and its tab; an older winner becomes the meeting's notes; "About the same" keeps both.
* **Resume** — a resume that adds nothing leaves the meeting and its notes exactly as they were.
* **About you** — at the top of Profile Intelligence → Cue Cards, read by live answers in every mode. Pro or trial.
* **Free trial** — starts by itself at a meeting with no AI set up; ends when its AI allowance runs out as well as at 30 minutes, with a "Free trial is almost over" warning; a refused answer says the trial ended instead of "check your API keys".
* **Speech** — failover skips providers that cannot handle the meeting's language; when your provider stops your key for quota, the banner says so and names the backup; local speech models say why they stopped (memory, download or engine).
* **Capture and screen answers** — Cmd/Ctrl+Y keeps HackerRank's statement and formulas, and a refused screenshot answer is retried with the page cropped.
* **Code checks** — Go is checked on Windows too, and an answer the toolchain could not check is never "corrected".
* **Reference files** — thirty or more PDFs index in batches and resume, and Spanish searches match accented text.
* **Home** — the meeting list shows meeting names only, and a meeting is deleted with one click on a Delete pill.
* **Settings** — a new Overlay tab, Connectors rebuilt, Skills folded into Intelligence, the Dictionary as word pills in Audio, one text size scale; Ambient AI Chat in General and Do not save meetings under Advanced.
* **Chat sheets** slide in and close smoothly.
* **Display** — restoring MocoCue AI brings it to the display under the pointer.
* **Ambient AI Chat** — shows "Mic is off" when it hears nothing, with Turn on mic. Turned off once on upgrade to 3.0.
* **Pro lifetime** — $60, with $79 struck through during a named sale.

### Fixed

* **Windows system audio** — capture that never started, went silent or played on another device works, and antivirus HTTPS scanning (Kaspersky and similar) no longer breaks connections.
* **Transcription** — meetings with no words transcribed on macOS and Windows, local models on a fresh machine, and Soniox going deaf after a silent start.
* **Speech language** — Auto follows the speaker for the whole meeting on MocoCue AI speech instead of locking onto the first language.
* **Garbled transcripts** — English no longer comes back as nonsense in another alphabet on microphones whose audio could not be converted to 16 kHz.
* **Speech errors** — a wrong key, expired plan or empty account says so and stops instead of "reconnecting"; ElevenLabs shows Out of Credits and no longer stays silent after a session ends.
* **Groq speech** — longer pieces, so its per-request minimum no longer inflates your bill.
* **Local models** — a memory reading the OS fails