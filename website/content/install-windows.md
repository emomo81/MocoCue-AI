# Install on Windows

MocoCue AI runs on Windows 10 and 11. There is no installer to download yet, so for now you start it from the source code.

## What you need

- Windows 10 version 2004 or later, or Windows 11. On older versions, the hidden window can show as a black box in a screen share.
- [Node.js](https://nodejs.org), which also gives you the `npm` command.
- A copy of the [MocoCue AI source code](https://github.com/emomo81/MocoCue-AI).

## Start it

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
