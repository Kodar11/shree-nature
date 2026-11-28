# Reel 01 — research note, sources and licences

Notion content was read only, not modified.

## Claims used in the video and where they come from

| Claim in video | Notion source | Note |
|---|---|---|
| The moon's path across the sky is divided into 27 parts called Nakshatras, from Ashwini to Revati. | Master page **"२७ नक्षत्र वृक्ष \| Nakshatra Tree Knowledge Base"**, section १. प्रस्तावना ("चंद्राच्या आकाशातील मार्गाचे २७ भाग केले जातात…") | Basic explanation only; no astronomy beyond this. |
| Your birth Nakshatra is the one the moon was in at your birth. | Notes from the original book *वाढदिवसाचे झाड* (Eknath Kumbhar), p. 21 "वाढदिवसाचे झाड कसे ठरवितात?", as recorded in the research for the knowledge base; also the sales page **"विक्री व टीम मार्गदर्शक"**, section ३ | |
| In tradition, each Nakshatra is linked with a tree, as recorded in panchangs and old texts. | Master page, section १ ("प्रत्येक नक्षत्राशी एक किंवा अधिक वृक्ष जोडलेले आहेत… 'नक्षत्रवृक्ष' किंवा 'आराध्यवृक्ष'"); the book cites the पंचांग अवकहडा चक्र and texts such as तंत्रराज तंत्र, बृहत्निघंटु रत्नाकर and अमरकोश; Sources database entries for *वाढदिवसाचे झाड* and *नक्षत्र : देवता आणि वृक्ष* (Date Panchangkarte, संकीर्ण सारणी p. 10) | Worded as **tradition**, with "in tradition" and "as recorded in…" on screen. |
| "A tree for each" rather than "27 trees" | Master page: "एक किंवा अधिक वृक्ष"; research callout: the sources still disagree on Vishakha, Anuradha and Shatataraka | No disputed tree is named or shown in the video. |
| Plant it, care for it, watch it grow. | Book: encourages giving saplings as birthday gifts; master page purpose (planting and conserving the birth-Nakshatra tree) | No medical, astrological or "luck" claims anywhere. |
| (Implicit) Tradition, not science | Master page callout "परंपरा आणि विज्ञान वेगळे ठेवले आहेत" | Reflected in the caption and the YouTube description. |

Not used on purpose: health benefits, astrological effects, and the names of specific species (the video's trees are generic and drawn in code, so they are not presented as any particular Nakshatra tree).

## Visual assets

| Asset | Source | Licence |
|---|---|---|
| Shree Nature logo | `public/brand/shree-nature-logo.png` (repository) | Shree Nature's own. Shown unaltered; `video/public/brand/shree-nature-logo-circle.png` only masks the black square corners into a transparent circle. |
| Sky, stars, constellation, moon path, trees, sapling, roots, light rays | Drawn in code with SVG/React (`video/src/components`, `video/src/scenes`) | Original work for Shree Nature |
| Film grain | Generated noise (`video/public/images/grain-*.png`) | Original |
| No photographs or stock footage | — | Not used: this build machine cannot reach image libraries. |

## Fonts

| Font | Source | Licence |
|---|---|---|
| Cormorant Garamond (500, 600, 500 italic) | npm `@fontsource/cormorant-garamond` | SIL Open Font License 1.1 |
| Inter (400, 500, 600) | npm `@fontsource/inter` | SIL Open Font License 1.1 |

## Audio

| Asset | Source | Licence |
|---|---|---|
| `video/public/audio/shree-nature-ambient-01.wav` — tanpura-style drone (D), soft pad, star chimes, final bell | Synthesised from scratch by `video/tools/compose_music.py`. No samples or recordings were used. | Original, owned by Shree Nature |
| Voiceover | **Not included.** See the recording guide in `shree-nature-intro-01-script.md`. | — |
