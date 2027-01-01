# MocoCue AI videos

- `mococue-guide-16x9.mp4`: how to use the app, in seven steps, with a tour of the overlay and the Detectable switch.
- `mococue-ad-9x16.mp4`: the ad for TikTok, Reels and Shorts.
- `mococue-ad-16x9.mp4`: the ad for YouTube and the website.

The screens in the guide were captured from version 3.4.0. The meeting, the notes and the people shown are examples.

## Change a line and rebuild

Needs Node 22+, Python 3 and ffmpeg. Work in a copy of `source/` outside OneDrive, because it installs large packages.

1. `mkdir out`, `npm init -y`, `npm pkg set type=module`, `npm i playwright kokoro-js`, `npx playwright install chromium`, `pip install numpy scipy`
2. Edit `lines.json`, then run `node tts.mjs` and `python vo.py` to record the voice.
3. Set the `FILM` (`guide` or `ad`) and `AR` (`16x9` or `9x16`) environment variables, then run `node render.mjs video out/silent.mp4`.
4. `python audio.py guide` (or `ad`) writes the soundtrack to `out/`.
5. `ffmpeg -i out/silent.mp4 -i out/guide.wav -c:v copy -c:a aac -b:a 256k -movflags +faststart final.mp4`
