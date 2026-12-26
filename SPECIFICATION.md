# Project Specification — 3D Memory Palace House

This document specifies how to build, extend, and deploy the **7-Word 3D Memory Palace** proof of concept, combining [`SKILL.md`](SKILL.md) architectural modeling with the **Method of Loci** extreme-storyboarding technique.

---

## 1. Core Architecture & Pages

| File | Purpose |
| :--- | :--- |
| `parts.json` | Millimeter-accurate 3D blueprint (56 parts: site, foundation, floor bays, stucco walls, glass windows, timber roof beams, slate roof slopes, interior furniture, and 7 memory items). |
| `index.html` | Interactive Three.js 3D house with Story Flight (1–7), 3D character/story props, floating `CanvasTexture` plaques, Build Order explode/rebuild mode, `WASD` + `←`/`→` + `+`/`-` controls, collapsible panels, and TTS narration. |
| `storyboard.html` | 7-frame visual storyboard (*The Little Girl & The Hungry Wolf*) with SVG scene sketches, 3D staging notes, and direct `/?stage=N` deep-links into the 3D house. |
| `story.html` | Single-page story document with embedded Azure Storage Kokoro audio players, per-stage feedback boxes, an overall feedback textbox, and bottom Clipboard/JSON export. |
| `why.html` | Cognitive science explanation of why Memory Palaces work and archive links to all Azure MP3 recordings. |
| `Dockerfile` & `fly.toml` | `caddy:2-alpine` static server that injects `OPENROUTER_API_KEY` and `DEEPINFRA_API_KEY` from Fly secrets into `/tts-defaults.json` at container startup. |

---

## 2. 3D House & `parts.json` Contract (`SKILL.md`)

Every entry in `parts.json` follows the schema:
- `id`, `name`, `group` (`site`, `foundation`, `ground_floor`, `outside_finish`, `roof`, `interior`, `memory_items`)
- `buildOrder` (1..56), `material`, `colorHex`
- `realSizeMm`, `positionMm`, `rotationDeg`
- `sitsOn`, `arrivesFrom`, `whatItDoes`
- Optional `shape` and `memoryStation` (1..7)

The 3D scene renders one mesh/group per `parts.json` entry (56/56 match), supporting:
1. **Story Flight Mode**: Damped camera flight between stations 1–7 along a `CatmullRomCurve3` golden path, with Roof Cutaway (`Roof: Lifted` / `Shown`) and Quiz Mode.
2. **Build Order Mode**: Scrubs or animates all 56 parts from `positionMm + arrivesFrom` to `positionMm` in `buildOrder`.

---

## 3. Extreme Storyboard & 3D Props ("Little Girl & The Hungry Wolf")

| Stage | Word | Room / Anchor | 3D Scene Implementation |
| :---: | :--- | :--- | :--- |
| 1 | **COMPASS** | Entry Foyer (Console Table) | Stylized Little Girl in red cloak + Hungry Wolf with glowing red eyes lunging at doorway + spinning brass Compass |
| 2 | **LANTERN** | Fireplace Hearth (Mantel) | Wolf Jaws & teeth arch framing the glowing amber Lantern |
| 3 | **TELESCOPE** | North Window Nook (Tripod) | Brass Telescope angled downward toward a dark crimson Wolf Stomach vortex ring |
| 4 | **HOURGLASS** | Dining Room (Oak Table) | Crystal Hourglass draining on the central oak table |
| 5 | **TEAPOT** | Kitchen Island (Marble Top) | Copper Teapot + white porcelain teacup & saucer |
| 6 | **VIOLIN** | Reading Alcove (Bookshelf) | Mahogany Violin with pulsing golden sound-wave rings |
| 7 | **KEY** | Study Desk | Gleaming golden survival Key on the writer's desk |

---

## 4. Controls & Collapsible UI

- **`W` / `A` / `S` / `D`**: Smooth horizontal camera walk-through inside the house.
- **`←` / `→`**: Jump between the 7 words/stations.
- **`+` / `-`** (or top-bar `+` / `−`): Zoom camera in and out.
- **Collapsible Panels**: Top Bar (`▾` / `▸ Menu`), Main Left Panel (`▾ Collapse` / `▸ Expand`), Story & Navigation section, Stage Feedback box, and Part Inspector.

---

## 5. Voice / TTS Fallback & Azure Storage

1. **TTS Fallback Order** in `index.html`:
   `Fish Audio` → `OpenRouter Audio` → `DeepInfra Kokoro (hexgrad/Kokoro-82M)` → `Azure Storage MP3` → `Browser SpeechSynthesis`.
2. **Secrets Handling**: Default OpenRouter and DeepInfra keys are stored in Fly.io secrets (`fly secrets set ...`) and written to `/tts-defaults.json` at container boot—never committed to Git. Users can override or reset keys in `⚙️ Voice / TTS` (`localStorage`).
3. **Azure Storage**: Kokoro MP3 recordings are stored in `deliverypilot-rg / dpprojects / memory-palace-audio`.

---

## 6. Feedback Collection

- Per-stage ratings (`🔥 Vivid`, `👍 Clear`, `✏️ Needs Tweak`) and notes are persisted in `localStorage` (`memory_palace_feedback_v1`) and shared across `index.html` and `story.html`.
- `index.html` provides **Stage-by-Stage Feedback** with **Bulk Feedback** (apply one note or `1: ...`..`7: ...` numbered lines to all 7 stages), **Copy All Feedback**, and **Download JSON**.

---

## 7. Build, Deploy & Verify

```bash
# Local preview (port > 30000)
python3 -m http.server 30087
open -a "Google Chrome" http://localhost:30087

# Deploy to Fly.io
fly deploy --yes
```
