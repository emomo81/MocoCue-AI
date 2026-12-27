# MocoCue AI Companion

A browser extension that sends the page you are reading to MocoCue AI on your own computer, when you ask for it.

## What it does

- **Capture a page.** Press Ctrl + Y (⌘ + Y on a Mac), or click the extension and choose Capture.
- **Bring in a coding problem.** On pages it recognises as coding problems, the text is attached when you press What to answer. You can turn this off in **Settings › Companion**.
- **Recognise meeting tabs**, so notes can be matched to your calendar.
- **Read names in Google Meet**, only if you turn it on.

It talks only to MocoCue AI on your computer. The app may then send a page's text to the AI provider you chose, to answer you. Read the [Companion privacy policy](./companion-privacy.md).

## Install it

The extension isn't in the Chrome Web Store. You add it from the source code, in Chrome or another Chromium browser such as Edge or Brave.

1. In the `natively-browser` folder of the [source code](https://github.com/emomo81/MocoCue-AI), run:

```
npm install
npm run build
```

2. Open `chrome://extensions` in your browser.
3. Turn on **Developer mode**.
4. Press **Load unpacked** and choose the `natively-browser/dist` folder.

> A build you load yourself can read the page you are on without asking for each site. That is how Chrome treats extensions loaded this way.

## Connect it

1. In MocoCue AI, open **Settings › Companion** and turn on **Phone Mirror**.
2. Press **Connect** next to Browser Extension.
3. Within a minute, click the extension's icon in your browser and press **Connect to MocoCue AI**.

A green dot means it is connected.

## If it doesn't work

- **"Open MocoCue AI and enable Phone Mirror"**: the app is closed, or Phone Mirror is off.
- **It takes a screenshot instead of the page**: click any browser tab once to wake the extension, then try again.
- **A page can't be captured**: browser pages such as `chrome://` and the extension store never allow it.
- **It stopped connecting after an update**: remove the old extension, load the new one, and connect again.
