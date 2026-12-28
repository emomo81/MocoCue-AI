# MocoCue AI Companion

A browser extension that sends the page you are reading to MocoCue AI on your own computer, when you ask for it.

## What it does

- **Capture a page.** Press Ctrl + Y (⌘ + Y on a Mac), or click the extension and choose Capture.
- **Bring in a coding problem.** On pages it recognises as coding problems, the text is attached when you press What to answer. You can turn this off in **Settings › Companion**.
- **Recognise meeting tabs**, so notes can be matched to your calendar.
- **Read names in Google Meet**, only if you turn it on.

It talks only to MocoCue AI on your computer. The app may then send a page's text to the AI provider you chose, to answer you. Read the [Companion privacy policy](./companion-privacy.md).

## Install it

The extension isn't in the Chrome Web Store yet, so you add it by hand. It works in Chrome and other Chromium browsers, such as Edge and Brave.

1. [Download the extension](../public/mococue-ai-companion.zip) (version 1.3.3).
2. Unzip it. On Windows, right-click the file and choose **Extract All**. On a Mac, double-click it.
3. Move the folder somewhere you will keep it. The extension stops working if you delete or move the folder later.
4. Open `chrome://extensions` in your browser. In Edge, open `edge://extensions`.
5. Turn on **Developer mode**.
6. Press **Load unpacked** and choose the unzipped folder, the one with `manifest.json` in it.

> Your browser may remind you that developer mode is on. The extension doesn't update itself, so come back here for new versions.

## Connect it

1. In MocoCue AI, open **Settings › Companion** and turn on **Phone Mirror**.
2. Press **Connect** next to Browser Extension.
3. Within a minute, click the extension's icon in your browser and press **Connect to MocoCue AI**.

A green dot means it is connected.

To use the keyboard shortcut on any site, press **Allow** next to **Capture any site** in the extension. Without it, open the extension on the page and press **Capture this page**.

## If it doesn't work

- **"Open MocoCue AI and enable Phone Mirror"**: the app is closed, or Phone Mirror is off.
- **It takes a screenshot instead of the page**: click any browser tab once to wake the extension, then try again.
- **A page can't be captured**: browser pages such as `chrome://` and the extension store never allow it.
- **"Manifest file is missing"**: you chose the wrong folder. Choose the one with `manifest.json` in it.
- **It stopped connecting after an update**: remove the old extension, load the new one, and connect again.
