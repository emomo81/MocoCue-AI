# Companion privacy policy

What the MocoCue AI Companion browser extension reads and where it goes. Last updated 27 December 2026.

## The short version

The extension sends information only to the MocoCue AI app on your own computer. It has no analytics and contacts no website or server of ours.

The app can then send the text of a captured page to the AI provider you chose, so it can answer your question. The app's own [Privacy policy](./privacy.md) covers that.

## What it reads

- **The page you capture**: its readable text, title and address, when you press Capture or use the shortcut.
- **Coding problems**: when you press What to answer on a page it recognises as a coding problem. This is on by default. Turn off **Auto-detect coding problems** or **Auto-attach coding context** in **Settings › Companion** to stop it.
- **Other kinds of page**, only if you turn those options on in the same place. Pages it recognises as sensitive are not sent automatically.
- **Meeting tabs**: while meeting detection is on, a short meeting identifier, the tab's title, and whether it is playing sound or in front. It doesn't send the full address, and it ignores incognito windows.
- **Names in Google Meet**, only if you turn this on: who is in the call and who is speaking. It doesn't read the call's sound, video or chat.
- **Your open tabs**: their titles and addresses, so the app can offer a list to choose from.

## What it stores

In your browser only: the pairing code that connects it to the app, and which tab you used last. Removing the extension deletes both.

## Why it asks for each permission

| Permission | Why |
|---|---|
| `activeTab`, `scripting` | Read the page you capture |
| `tabs` | Find the right tab, list tabs, and recognise meetings |
| `storage` | Remember the connection to the app |
| `alarms` | Stay ready for the shortcut |
| `offscreen` | Match the icon to your browser's light or dark theme |
| Access to `127.0.0.1` and `localhost` | Talk to the app on your computer |
| Access to other sites | Read a page you capture. The browser asks you first. A copy you build from the source code has this from the start |

## Questions

See [Get help](./contact.md).
