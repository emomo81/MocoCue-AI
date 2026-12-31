# Privacy policy

What MocoCue AI keeps on your computer, what leaves it, and how to control that. Last updated 27 December 2026.

This page covers the MocoCue AI desktop app. The browser extension has [its own policy](./companion-privacy.md).

## Who is involved

MocoCue AI is a personal, modified copy of Natively. The MocoCue AI project receives data from the app only if you create an [account](#if-you-create-an-account), which is optional. The app also uses online services run by **Natively AI Private Limited**, so some information goes to them. What they do with it is covered by [MocoCue AI's privacy policy](https://natively.software/privacy).

## What stays on your computer

- Meetings, transcripts, notes and your files. They are stored in a database that is **not encrypted**, so anyone who can use your computer account could read them. Turning on full-disk encryption helps.
- Your résumé and job description, if you add them in **Settings › Assistant**. They are not encrypted either.
- Your provider keys, which are encrypted using your system's secure storage.

Meetings, résumés and job descriptions are never uploaded to a MocoCue AI account.

## What leaves your computer

| What | Where it goes | When |
|---|---|---|
| Your email address, password and synced modes | Google Firebase | Only if you create an account |
| Live audio | The speech provider you choose | During a meeting, unless you use a local speech model |
| Questions, parts of the transcript, screenshots and files, plus your résumé and job description if you turn on your profile | The AI provider you choose | When you ask, or when notes are written, unless you use a local model |
| Usage events, such as "a meeting was held" | MocoCue AI's server and Google Analytics | By default |
| Diagnostics, such as errors and timings | MocoCue AI's server and its logging services | By default |
| An installation ID | MocoCue AI's server | Once, when the app is first used |
| Notes and transcript you share as a link | MocoCue AI's server | Only when you create a link |
| Full transcripts to improve Auto Answer | MocoCue AI | Only if you agree |
| Notes you send to Slack, Notion, Gmail and others | That service | Only when you connect it |

Usage events and diagnostics are designed not to contain what you say, see or type. They are linked to your device.

If you use MocoCue AI's own transcription, MocoCue AI's policy says short excerpts of the transcript stay in its server logs for up to 30 days.

## If you create an account

Accounts are in version 3.3.3 and later. You don't need one to use MocoCue AI. An account copies your modes to your other computers.

**What is stored**

- Your email address.
- The names and instructions of the modes you write, which mode you chose, and whether your profile is turned on. Don't put anything private in a mode's instructions.

**Who holds it**

It is stored with Firebase, a Google service. Your account and synced modes are kept in the United States. Firebase handles your password, so the MocoCue AI project can't see it. To prevent abuse, it also records technical details such as your IP address, which it keeps for a few weeks. See [Firebase's privacy information](https://firebase.google.com/support/privacy).

**Who can see it**

Other users can't open your data. The person who runs MocoCue AI can see your email address and synced modes in Firebase. They are used only to run your account.

**How to delete it**

In **Settings › Assistant**, choose to delete your account and enter your password. This removes your account and synced modes from Firebase, though Google can take up to 180 days to clear account details from its systems and backups. The modes on your computer stay there.

## Your choices

- **Usage statistics**: turn it off in Settings to stop usage events, diagnostics and Google Analytics. The one-time installation ID isn't covered by this switch.
- **What the AI provider may receive**: AI Providers has switches for transcripts, screenshots and other data. They don't stop live audio going to a cloud speech provider.
- **Local models**: see [Run it with local models](./local-ai.md).
- **Do not save meetings**: in **Settings › General**, keeps no meeting history.
- **Delete a meeting**: point at it on the home page and press Delete. This can't be undone in the app, though traces may be recoverable from the disk.

## Other people in your meetings

You are responsible for telling people that they are being recorded or transcribed, and for getting permission where the law requires it.

## Questions

See [Get help](./contact.md). For data held by MocoCue AI, contact MocoCue AI directly using the details in its policy.
