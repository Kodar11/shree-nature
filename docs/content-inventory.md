# Content inventory — 27 Nakshatras

Source: Notion workspace **"२७ नक्षत्र वृक्ष | Nakshatra Tree Knowledge Base"** → database **"२७ नक्षत्रे | 27 Nakshatras"** (data source `collection://420b1277-45aa-810c-8697-000ba589df6f`) and **"संदर्भ आणि संशोधन स्रोत | Sources & References"**. Read **read-only** on 2026-11-29; nothing in Notion was modified.

Exported to `src/data/nakshatras/NN-slug.json` (validated by `src/data/nakshatras/schema.ts`) and `src/data/sources.ts`.

## How the export maps Notion

| Notion | Site field |
|---|---|
| नक्षत्र नाव / English Name / क्रमांक | `name.mr` / `name.en` / `number` |
| संबंधित वृक्ष / English Tree Name | `tree.mr` / `tree.en` |
| Botanical Name / Botanical Family | `tree.botanicalName` (+ `botanicalNote` for synonyms, alternatives, caveats) / `tree.family` |
| रास / देवता / वृक्ष प्रकार | `rashi` / `deity` / `tree.type` |
| पर्यायी आराध्यवृक्ष / क्षेमकर वृक्ष / धार्यौषधि | `alternativeTrees` / `kshemkarTree` / `dharyaushadhi` |
| स्रोत पडताळणी / माहितीची स्थिती | `sourceVerification` / `contentStatus` |
| स्रोत तुलना / मतभेद / पुस्तक पान | `sourceComparison` / `bookPages` |
| Page section १ (चार मुद्दे) | `summary.{intro,tree,tradition,ecology}` |
| Page sections २–८ | `sections.{nakshatra,identity,cultural,botanical,cultivation,uses,ecology}` |
| Inline labels ✅ 📜 🔍 ⚠️ ❔ | `tag`: verified / traditional / researching / conflict / unavailable |
| Red ⚠️ सुरक्षितता callouts | `safety` |
| Section १० + मुख्य संदर्भ relation | `sources[]` → `src/data/sources.ts` |
| Image property | `image` — **null for all 27** (see below) |

Marathi text is transcribed from Notion. **English text is a draft translation** prepared during development (`translation.en: "draft"`, shown on each English page) and needs review by the owner.

## Status per Nakshatra

Legend — Mapping: ✅ all sources agree · ⚖️ sources conflict. Botanical: ✅ verified against an authoritative database · 🔍 from book/booklet, independent check pending.

| # | Nakshatra | Tree (mr / en) | Botanical name | Family | Mapping | Botanical | Notion status | Notes / missing |
|---|---|---|---|---|---|---|---|---|
| 1 | अश्विनी Ashwini | कुचला / काजरा · Strychnine tree | *Strychnos nux-vomica* | Loganiaceae | ✅ | 🔍 | Researching | **Toxic** — safety note shown. Pests/pruning, wildlife links unavailable. |
| 2 | भरणी Bharani | आवळा · Amla | *Phyllanthus emblica* | Phyllanthaceae | ✅ | 🔍 | Researching | — |
| 3 | कृत्तिका Krittika | उंबर / औदुंबर · Cluster fig | *Ficus racemosa* | Moraceae | ✅ | 🔍 | Researching | Datta-tradition link needs a source. Pests/pruning unavailable. |
| 4 | रोहिणी Rohini | जांभूळ · Jamun | *Syzygium cumini* | Myrtaceae | ✅ | 🔍 | Researching | — |
| 5 | मृगशीर्ष Mrigashirsha | खैर · Cutch tree | *Senegalia catechu* | Fabaceae | ✅ | ✅ WFO/POWO | Researching | Website's Ud page also claims Mrigashirsha (website inconsistency, noted). |
| 6 | आर्द्रा Ardra | कृष्णागरू · Agarwood (alt. चंदन, बेहडा) | *Aquilaria malaccensis* | Thymelaeaceae | ✅ | 🔍 | Researching | Website's *A. agallocha* synonymy unverified. Konkan suitability uncertain; CITES II. |
| 7 | पुनर्वसू Punarvasu | बांबू / वेळू · Bamboo | *Bambusa* spp. | Poaceae | ✅ | 🔍 | Researching | **Species not determined.** |
| 8 | पुष्य Pushya | पिंपळ · Peepal | *Ficus religiosa* | Moraceae | ✅ | 🔍 | Researching | — |
| 9 | आश्लेषा Ashlesha | नागचाफा / नागकेशर | *Mesua ferrea* | Calophyllaceae | ✅ | ✅ NParks | Researching | Flowering season unavailable. |
| 10 | मघा Magha | वड · Banyan | *Ficus benghalensis* | Moraceae | ✅ | 🔍 | Researching | — |
| 11 | पूर्वाफाल्गुनी Purva Phalguni | पळस · Flame of the forest | *Butea monosperma* | Fabaceae | ✅ | 🔍 | Researching | — |
| 12 | उत्तराफाल्गुनी Uttara Phalguni | पायरी / पिंपरी (प्लक्ष) · Plaksha fig | *Ficus lacor* | Moraceae | ✅ | ✅ POWO (species) | Researching | **Notion inconsistency:** properties say *Ficus lacor* (book + POWO); page body still says species unconfirmed pending a specimen. Species-specific botany/cultivation unavailable. |
| 13 | हस्त Hasta | जाई · Jasmine (alt. रिठा) | *Jasminum* sp. | Oleaceae | ✅ | 🔍 (Ritha ✅) | Researching | Jasmine species unconfirmed (likely *J. grandiflorum*). |
| 14 | चित्रा Chitra | बेल · Bael | *Aegle marmelos* | Rutaceae | ✅ | 🔍 | Researching | — |
| 15 | स्वाती Swati | अर्जुन · Arjuna | *Terminalia arjuna* | Combretaceae | ✅ | 🔍 | Researching | — |
| 16 | विशाखा Vishakha | प्राजक्त / पारिजातक | *Nyctanthes arbor-tristis* | Oleaceae | ⚖️ | 🔍 | **Needs Review** | Book: Prajakta · Date: **Nagkeshar**. Both shown. |
| 17 | अनुराधा Anuradha | बकुळ · Bullet wood | *Mimusops elengi* | Sapotaceae | ⚖️ | 🔍 | **Needs Review** | Book: Bakul · Date: **Nagkeshar/Nagchapha** · Website: Sita Ashok. All shown. |
| 18 | ज्येष्ठा Jyeshtha | काटेसावर · Red silk-cotton | *Bombax ceiba* | Malvaceae | ✅ | 🔍 | Researching | Lodh (alternative) details unavailable. |
| 19 | मूळ Mula | राळ / साल · Sal | *Shorea robusta* | Dipterocarpaceae | ✅ | 🔍 | Researching | Identity of local "Dev-babhul" to check. Konkan suitability doubtful. |
| 20 | पूर्वाषाढा Purva Ashadha | वेत (वंजुल) · Rattan cane | *Calamus rotang* | Arecaceae | ✅ | ✅ (book) | Researching | **Notion inconsistency:** properties resolved to *Calamus rotang*; page body still says identity unknown. Botany/cultivation/ecology **all unavailable**. |
| 21 | उत्तराषाढा Uttara Ashadha | फणस · Jackfruit | *Artocarpus heterophyllus* | Moraceae | ✅ | 🔍 | Researching | — |
| 22 | श्रवण Shravana | रुई · Crown flower | *Calotropis gigantea* | Apocynaceae | ✅ | 🔍 | Researching | **Toxic latex** — safety note. *C. procera* in some regions. |
| 23 | धनिष्ठा Dhanishta | शमी · Khejri | *Prosopis cineraria* | Fabaceae | ✅ | 🔍 | Researching | Not to be confused with invasive *P. juliflora*. |
| 24 | शततारका Shatabhisha | कदंब · Kadam | *Neolamarckia cadamba* | Rubiaceae | ⚖️ | 🔍 | **Needs Review** | Book: Kadamb · Date: **Kalamb** (= *Mitragyna parvifolia*, different species). Both shown. |
| 25 | पूर्वाभाद्रपदा Purva Bhadrapada | आंबा · Mango | *Mangifera indica* | Anacardiaceae | ✅ | 🔍 | Researching | — |
| 26 | उत्तराभाद्रपदा Uttara Bhadrapada | कडुलिंब · Neem | *Azadirachta indica* | Meliaceae | ✅ | 🔍 | Researching | Safety note (neem oil & children). |
| 27 | रेवती Revati | मोह · Mahua | *Madhuca longifolia* | Sapotaceae | ✅ | 🔍 | Researching | Processing/sale of Mahua flowers may be regulated. |

**Summary:** 27/27 pages exported. 24 mappings agree across sources; 3 conflict (Vishakha, Anuradha, Shatabhisha) and are shown with every source's view — nothing was resolved by guesswork. No Nakshatra is marked "Verified" overall in Notion yet (all "Researching" or "Needs Review").

## Missing / to do (owner or researcher)

1. **Tree photographs — none supplied.** Every page shows an illustrated, clearly labelled "Photo placeholder". Needed: an authentic, licensed photo per tree (ideally whole tree + leaf + flower/fruit). Add as `public/images/trees/<slug>.jpg` and set `image` in the JSON (with `alt` and `credit`). The book's photos were **not** used (copyright check pending, per Notion note).
2. **English review** of all 27 draft translations.
3. **Resolve the 3 conflicts** editorially (or keep showing both).
4. **Update Notion bodies** for Uttara Phalguni and Purva Ashadha to match their resolved properties (we did not edit Notion).
5. **Independent botanical checks** — most numbers (height, seasons, germination) are tagged "being verified" (🔍) in Notion. POWO checks are done only for *Senegalia catechu*, *Sapindus trifoliatus*, *Ficus lacor*; NParks for *Mesua ferrea*.
6. **Species decisions** before selling plants: Punarvasu (which bamboo), Hasta (which jasmine), Shravana (*C. gigantea* vs *procera*). Notion's own guidance: don't print a botanical label until confirmed.
7. Deep-research report referenced in Notion is listed as unavailable.

## Journal

Published (marked "awaiting editorial review", reviewer `null`):
- `what-are-nakshatra-trees` (en, mr)
- `how-to-find-your-birth-nakshatra` (en, mr)
- `caring-for-a-young-sapling` (en, mr)

Proposed topics **not written** (intentionally not stubbed): The Cultural Significance of Trees in Indian Traditions · How to Grow a Tree from Seeds · How to Choose the Right Pot for a Tree · Why Planting Native Trees Matters · How to Transplant a Growing Sapling · Planting a Tree for a Birthday. Each needs sources before publishing.
