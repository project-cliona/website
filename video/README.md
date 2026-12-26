# Features video

The narrated ~2-minute product tour on `/features`, built with [Remotion](https://www.remotion.dev).
Output lives in `../public/video/` and is committed; everything here regenerates it.

## Files
- `voiceover.json`: the script (one entry per scene) and voice settings. **Edit this to change what's said.**
- `public/vo/`: generated voiceover clips + `durations.json`. Scene lengths follow these.
- `public/music/bed.mp3`: background music, composed by `scripts/music.mjs` (royalty-free, generated in code). Ducked under the voice in `src/components/Music.tsx`.
- `public/caps/`: screenshots of the app (squalto.com, demo account, owner name replaced, nothing submitted).
- `public/film.mp4`: the landing-page product film (fetched by `npm run video:setup`, not committed).
- `src/scenes/index.tsx`: every scene. Visual beats are timed as fractions of each scene's voiceover.

## Workflow
Remotion is installed in the website's own `node_modules` (dev dependencies), so there's no separate install. From `website/`:
```bash
npm install                         # once, installs the site and the video tools
npm run video:setup                 # fetch the product film
npm run video:voiceover             # all scenes, or: npm run video:voiceover -- templates
npm run video:music                 # recompose the music bed to the new length
npm run video:studio                # preview and scrub in the browser
npm run video:render                # master + 1080p/720p web files, poster and captions
npx tsc -p video                    # type-check the video project
```
`video:voiceover` needs `ELEVENLABS_API_KEY` (env var or `~/.config/squalto/video.env`).
Voice: Sarah (`eleven_multilingual_v2`, stability 0.3, style 0.45). The free ElevenLabs plan allows ~10k characters a month; the whole script is ~1.9k.

## Notes
- Figures on screen are sample data, not customer results.
- Music sits at ~−14 dB under the voice and swells to ~−6 dB in the pauses (`UNDER_VOICE` / `IN_GAPS` in `src/components/Music.tsx`). Re-run `npm run video:music` after changing the voiceover so the track length matches.
