# Install on Windows

MocoCue AI runs on Windows 10 and 11. Download the installer, or start it from the source code.

## What you need

- Windows 10 version 2004 or later, or Windows 11. On older versions, the hidden window can show as a black box in a screen share.
- An internet connection for the download, and for any online AI provider you choose.

## Install it

1. [Download the installer](https://mococue-ai.vercel.app/download/?os=windows) (about 835 MB).
2. Open **MocoCue.AI-Setup-3.3.2.exe** from your **Downloads** folder.
3. If Windows shows a warning, choose **More info**, then **Run anyway**. It appears because the installer isn't signed yet.
4. Finish the installer, then open **MocoCue AI** from the Start menu.

## Or start it from the source code

You need [Node.js](https://nodejs.org), which also gives you the `npm` command, and a copy of the [MocoCue AI source code](https://github.com/emomo81/MocoCue-AI).

1. Open PowerShell in the folder that holds the source code.
2. The first time only, install the app's parts:

```
npm install
```

3. Start the app, and leave the window open while you use it:

```
npm run dev:agent
```

The first start can take a few minutes.

## Allow the microphone

Open **Settings › Privacy & security › Microphone** in Windows and turn on both switches, so desktop apps can hear you. Capturing the screen needs no permission on Windows.

## Next

- [Your first meeting](./first-meeting.md)
- [Use your own AI key](./ai-keys.md)
