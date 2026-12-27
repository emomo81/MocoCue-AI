# MocoCue AI

MocoCue AI is a personal, non-commercial desktop fork of Natively, maintained by **Emmanuel G. Momo (Mocodex Tech)** for reviewing meetings and practicing interviews.

This project is based on Natively, originally developed by Natively AI Private Limited.

It is not an official Natively build and is not affiliated with or endorsed by Natively AI Private Limited. The [Natively Personal Use Source License](LICENSE) applies in full: personal, educational, research and non-commercial use is permitted, while commercial use requires written permission from Natively AI Private Limited. Emmanuel's maintainer credit covers the fork's own changes and does not transfer or replace the upstream copyright, license, or attribution notices.

## What it does

- Live meeting transcription and an interview/meeting copilot overlay
- Post-meeting notes, summaries, action items and follow-up drafts
- Profile Intelligence: resume/job-description context, role insight, company research and answer practice
- Modes Manager and overlay customization
- Calendar integration, meeting history, global shortcuts and connectors
- Bring-your-own-key (BYOK) AI and speech providers, plus local/on-device model options
- Existing API-key and Pro-license activation, deactivation and usage status in **Settings -> License & Usage**

## Development

Requirements: Node.js `>=22.13.0` and npm. Commands are Node-based and work on macOS and Windows.

```bash
npm install                 # also runs native/model postinstall scripts
npm run dev                 # renderer only (Vite)
npm run build               # clean, TypeScript build, renderer bundle
npm run build:electron      # compile the Electron main/preload code
npm run app:dev             # renderer + Electron in development
npm run app:build           # build and package the desktop app for the host OS
```

## License

This project is governed by the [Natively Personal Use Source License v1.0](LICENSE).

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the latest version history.
