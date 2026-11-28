# Shree Nature — Reel 01: "What Are the 27 Nakshatra Trees?"

**Length:** 30 s · 1080 × 1920 · 30 fps · 58 spoken words

## Final narration (≈ 30 s at a calm pace)

> Indian tradition sees 27 Nakshatras in the night sky.
> Together, they divide the moon's path across the sky.
> The one the moon was in when you were born is your birth Nakshatra.
> Old panchangs and texts link each Nakshatra with a tree.
> Find yours. Plant it. Care for it. Watch it grow.
> Shree Nature. Discover your Nakshatra tree.

### About the hook
The suggested opening ("Did you know that the stars in our traditional sky have a connection to the trees around us?") takes about 4 seconds to say before it gets to the point. Most viewers watch Reels muted, so the hook is carried **on screen** instead. A partly drawn constellation and the line "27 Nakshatras." are already there on frame 0, and "A tree for each." lands at about 1 s. The voice opens with a fact rather than a question.

We changed "27 Nakshatras. 27 Trees." to **"27 Nakshatras. A tree for each."** The Notion research records that a Nakshatra can be linked with *one or more* trees, and that the sources disagree for three of them. So "27 trees" would overstate the case.

## Scene-by-scene

| # | Time | Visual | On-screen text | Narration / subtitle |
|---|---|---|---|---|
| 1 · Hook | 0–3.6 s | Deep forest-green night sky. Stars twinkle in. The five-star arc from the logo draws itself while the camera slowly pushes in. | **27 Nakshatras.** / *A tree for each.* | "Indian tradition sees 27 Nakshatras in the night sky." |
| 2 · What are Nakshatras? | 3–8.6 s | A circle (the moon's path) draws with 27 points on it. A glowing moon travels around and stops on one division, which turns gold. The centre label changes from "27 · parts of the moon's path" to "at your birth · your Nakshatra". The whole circle lifts away. | **What are Nakshatras?** | "Together, they divide the moon's path across the sky." / "The one the moon was in when you were born is your birth Nakshatra." |
| 3 · Stars to tree | 8–15.6 s | A gold horizon line draws. The 27 stars drift down and land as leaves on a tree drawn in fine cream lines. Dawn light rises from the horizon. | **In tradition, each Nakshatra** / *is linked with a tree.* / AS RECORDED IN PANCHANGS AND OLD TEXTS | "Old panchangs and texts link each Nakshatra with a tree." |
| 4 · Discover. Learn. Grow. | 15–23 s | Close-up in soil and sunlight: roots spread, a stem rises and leaves unfurl, with light rays and floating specks of light. The camera pulls back as the sapling becomes a full tree on rolling ground. | **Discover. Learn. Grow.** (one word at a time) | "Find yours. Plant it." / "Care for it. Watch it grow." |
| 5 · Brand | 23–30 s | A tree silhouette with the constellation arc above it, drawn exactly where the logo's own tree and stars sit. The real logo dissolves in over it with a soft glow, then a gold divider and the CTA. The logo is held for about 4.5 s. | **Discover Your Nakshatra Tree** | "Shree Nature. Discover your Nakshatra tree." (no burned-in subtitle: the logo and CTA already show the same words) |

## Voiceover recording guide (step still to do)

No approved text-to-speech service was available, and no paid service was used. The MP4 is a **music-only cut with burned-in subtitles**. It works as a silent-first Reel, but it does **not** contain a voice.

**Voice:** warm, clear Indian English; friendly teacher, not an advertisement. Moderate pace, about 2 words per second. No dramatic reverb.

**Recording:** record in a quiet room with a phone close to the mouth (15–20 cm). Use WAV, 48 kHz. Leave 1 s of silence before the first line.

| Line | Must start | Must end | Tip |
|---|---|---|---|
| Indian tradition sees 27 Nakshatras in the night sky. | 0.4 s | 3.0 s | Light stress on "27" |
| Together, they divide the moon's path across the sky. | 3.2 s | 5.7 s | Calm, explanatory |
| The one the moon was in when you were born | 5.9 s | 7.7 s | Slight slowing |
| is your birth Nakshatra. | 7.7 s | 9.3 s | Warm, personal |
| Old panchangs and texts link each Nakshatra with a tree. | 9.8 s | 13.8 s | Unhurried; this is the key idea |
| Find yours. Plant it. | 15.6 s | 18.4 s | Short pauses between phrases |
| Care for it. Watch it grow. | 18.6 s | 21.8 s | Gentle smile in the voice |
| Shree Nature. Discover your Nakshatra tree. | 24.2 s | 28.6 s | Pause after "Shree Nature." |

**Adding the voice:**
1. Save the take as `video/public/audio/voiceover-01.wav`, edited to line up with the start times above.
2. Run:

   ```
   cd video
   REMOTION_CHROME=/usr/bin/google-chrome npx remotion render src/index.ts ShreeNatureIntro ../output/shree-nature-intro-01-vo.mp4 --props='{"voiceover":"audio/voiceover-01.wav","music":"audio/shree-nature-ambient-01.wav","showSubtitles":true}'
   ```

   The music automatically ducks to about 32 % under the voice. Use plain `npm run render` if Remotion's own browser download works on your machine.
3. If a line runs long, adjust its `start`/`end` in `video/src/data/script.ts`. The subtitles and SRT come from that file.
