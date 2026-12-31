# Chrome Web Store listing

Text to paste into the [developer dashboard](https://chrome.google.com/webstore/devconsole). Checked against extension version 1.3.3.

## Before you submit

- Your permission from Natively AI Private Limited is in writing and covers a browser extension.
- You uploaded the package as a draft, and the ID the store gave it is in `PINNED_EXTENSION_IDS` in `electron/services/PhoneMirrorService.ts`.
- A MocoCue AI version with that ID is on the website. Version 3.3.3 refuses the store extension, so a reviewer could not connect it.

## Package

`natively-browser/mococue-ai-companion-store.zip`. To make it again, run `npm run build:store` in `natively-browser`.

## Store listing

**Name and summary** come from the package:

> MocoCue AI Companion

> MocoCue AI companion. Sends the active tab's content to your local MocoCue AI app when asked, and which meeting tab you're in.

**Description**

```
MocoCue AI Companion sends the page you are reading to the MocoCue AI app on your own computer, so you can ask about it.

You need the MocoCue AI app. The extension does nothing without it. Get it at https://mococue-ai.vercel.app

WHAT IT DOES
• Capture a page: press Capture this page, or the app's shortcut, and the page's text goes to the app.
• Coding problems: when you ask the app for an answer, the problem on your page is included. You can turn this off in the app.
• Meeting tabs: the app can tell which meeting you are in and match your notes to it.
• Google Meet names: if you allow it, transcripts show who is speaking.

WHERE YOUR DATA GOES
The extension sends data only to the MocoCue AI app on your computer. It has no analytics or ads. The app can then send a page's text to the AI provider you chose, to answer you.

HOW TO CONNECT
1. In MocoCue AI, open Settings › Companion and turn on Phone Mirror.
2. Press Connect next to Browser Extension.
3. Within a minute, open this extension and press Connect to MocoCue AI.

Based on MocoCue AI, originally developed by Natively AI Private Limited. MocoCue AI is not an official Natively product.
```

| Field | Value |
|---|---|
| Category | Tools |
| Language | English |
| Store icon | `store-icon-128.png` |
| Screenshots, in order | `screenshot-1-capture.png`, `screenshot-2-sent.png`, `screenshot-3-connect.png`, `screenshot-4-private.png` |
| Small promo tile | `promo-small-440x280.png` |
| Homepage | https://mococue-ai.vercel.app/companion/ |
| Support | https://mococue-ai.vercel.app/contact/ |

## Privacy

**Single purpose**

```
Gives the MocoCue AI desktop app on the same computer the context of the user's current browser page or meeting, so the app can answer questions about it.
```

**Permission reasons**

| Permission | Reason to paste |
|---|---|
| `activeTab` | Reads the current page's text when the user opens the extension and presses Capture this page. |
| `scripting` | Runs the extension's own bundled script in the page to extract its readable text. If the user allows Google Meet, it also runs a bundled script there to read participant names and who is speaking. |
| `storage` | Saves the pairing code for the user's MocoCue AI app, and remembers the last active tab so the right page is captured. |
| `alarms` | Wakes the extension regularly to keep its connection to the app on the user's computer, so the app's capture shortcut works. |
| `tabs` | Finds the page the user was last on, lists open tabs in the app so the user can pick one, and recognises meeting tabs. |
| `offscreen` | Checks whether the browser uses a light or dark theme, so the toolbar icon stays visible. |
| Host permissions | 127.0.0.1 and localhost: connects to the MocoCue AI app on the user's own computer. All other sites are optional and not granted at install. Chrome asks the user before giving access to a site, to all sites, or to Google Meet. Access is used to capture pages from the app's shortcut, include coding problems, and read Google Meet names. |

**Remote code:** No. All code is in the package.

**Data usage.** Tick these three. The data stays on the user's computer as far as the extension goes, but it is still handled:

- **Website content**: the text of captured pages.
- **Web history**: addresses and titles of captured pages and open tabs.
- **Personally identifiable information**: names of people in a Google Meet call, if the user allows it.

Then read the three statements about selling, unrelated use and credit checks. The extension's code does none of these. You are the one certifying them.

**Privacy policy**

```
https://mococue-ai.vercel.app/companion-privacy/
```

## Test instructions for the reviewer

```
This extension works with the free MocoCue AI desktop app for Windows. No account is needed.

1. Install the app from https://mococue-ai.vercel.app/download/?os=windows
   The installer is not code-signed, so Windows may show a warning: choose More info, then Run anyway.
2. In the app, open Settings › Companion, turn on Phone Mirror, then press Connect next to Browser Extension.
3. Within a minute, open the extension and press Connect to MocoCue AI. It shows Connected.
4. Open any article and press Capture this page. The extension shows Sent to MocoCue AI.
```

## Old pictures

Don't upload `screenshot_flow`, `screenshot_popup` or `screenshot_working` from the folder above. They show Natively's name and an old design.
