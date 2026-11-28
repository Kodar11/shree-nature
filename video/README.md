# Shree Nature — social video (Remotion)

This is a separate package, so video dependencies never enter the Next.js website bundle.

```
cd video && npm install
npm run preview        # Remotion Studio
npm run render         # ../output/shree-nature-intro-01.mp4
npm run render:cover   # ../output/shree-nature-intro-01-cover.png
```

From the repository root: `npm run video:preview` / `npm run video:render`.

**No internet access for Remotion's browser download?** Point it at a local Chrome first:
`export REMOTION_CHROME=/usr/bin/google-chrome` (see `remotion.config.ts`).

**Layout:**
- `src/data/script.ts`: narration, subtitle cues, on-screen text and scene timing (single source)
- `src/styles/theme.ts`: colours, fonts, safe areas, logo constellation geometry
- `src/components`: reusable parts (Constellation, AnimatedText, Subtitles, Logo, Tree, Starfield, Sky)
- `src/scenes`: the five scenes of Intro #01
- `tools/compose_music.py`: original score generator (`python3 tools/compose_music.py out.wav`, then normalise with `ffmpeg loudnorm I=-16`)

**Adding a voiceover:** pass `--props='{"voiceover":"audio/voiceover-01.wav","music":"audio/shree-nature-ambient-01.wav","showSubtitles":true}'` to the render.

See `docs/social-content-style-guide.md` for the visual system.
