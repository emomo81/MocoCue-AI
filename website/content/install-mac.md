# Install on a Mac

MocoCue AI is written for macOS 12 and later. There is no installer to download yet, and this version has not been tested on a Mac.

## What you need

- A Mac with macOS 12 or later.
- [Node.js](https://nodejs.org), which also gives you the `npm` command.
- A copy of the [MocoCue AI source code](https://github.com/emomo81/MocoCue-AI).

## Start it

1. Open Terminal in the folder that holds the source code.
2. The first time only, install the app's parts:

```
npm install
```

3. Start the app:

```
npm run dev:agent
```

## Allow what macOS asks for

In **System Settings › Privacy & Security**, turn on:

- **Microphone**, so the app can hear you.
- **Screen & System Audio Recording** (called Screen Recording on macOS 14 and earlier), so it can see your screen and hear the other side of a meeting. Quit the app and open it again afterwards.
- **Accessibility**, only if you want to type into the overlay while your meeting keeps focus.

When you start the app from Terminal, macOS may list these permissions under Terminal or Electron instead of MocoCue AI.

## Next

- [Your first meeting](./first-meeting.md)
- [Use your own AI key](./ai-keys.md)
