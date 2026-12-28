# Troubleshooting

Fixes for the most common problems. If yours isn't here, [get help](./contact.md).

## The other person isn't transcribed

- **Windows:** in **Settings › Audio**, set Output Device to the speaker or headset your meeting plays through.
- **Mac:** allow Screen & System Audio Recording, then restart the app. If that doesn't help, set System Audio Capture to **ScreenCaptureKit**.

## Nothing is transcribed at all

Check that a speech provider is chosen in **Settings › Audio** and that **Test Connection** passes. Then check that the microphone is allowed.

## It doesn't answer

Open **Settings › AI Providers** and check that a key is saved and a model is chosen. An expired key, or a provider account without credit, also stops answers.

## The overlay shows on a screen share

Turn on Undetectable, then try a test share. Zoom on a Mac needs one extra setting: see [Supported apps](./supported-apps.md).

## I can't click the overlay

Mouse passthrough is on. Press Ctrl + Shift + B (⌘ + Shift + B on a Mac). If another program uses that shortcut, change it in **Settings › Keybinds**.

## The page in my browser says "Launcher crashed"

You opened the desktop app's screen in a normal browser, where it can't run. Start the desktop app with `npm run dev:agent` instead.

## Pro features won't activate

MocoCue AI can't activate the original app's Pro features. MocoCue's own Auto Answer, Modes and Profile need no activation: open **Settings › Assistant**. See [About MocoCue AI](./about.md).
