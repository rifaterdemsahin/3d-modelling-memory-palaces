# Project Specification — 3D Memory Palace House

This document specifies how to build, extend, and deploy the **7-Word 3D Memory Palace** proof of concept, combining [3D-house skill](../skills/3d-house-website/SKILL.md) architectural modeling with the **Method of Loci** extreme-storyboarding technique.

---

## 1. Core Architecture & Pages

| File | Purpose |
| :--- | :--- |
| `parts.json` | Millimeter-accurate 3D blueprint (56 parts: site, foundation, floor bays, stucco walls, glass windows, timber roof beams, slate roof slopes, interior furniture, and 7 memory items). |
| `palaces/seven-objects/palace.html` | Interactive Three.js 3D house with Story Flight (1–7), 3D character/story props, floating `CanvasTexture` plaques, Build Order explode/rebuild mode, `WASD` + `←`/`→` + `+`/`-` controls, collapsible panels, and TTS narration. |
| `storyboard.html` | 7-frame visual storyboard (*The Little Girl & The Hungry Wolf*) with SVG scene sketches, 3D staging notes, and direct `/?stage=N` deep-links into the 3D house. |
| `story.html` | Single-page story document with embedded Azure Storage Kokoro audio players, per-stage feedback boxes, an overall feedback textbox, and bottom Clipboard/JSON export. |
| `why.html` | Cognitive science explanation of why Memory Palaces work and archive links to all Azure MP3 recordings. |
| `Dockerfile`, `Caddyfile` and `fly.toml` | Caddy serves the palace directory and redirects old bookmarks. |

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

1. **TTS Fallback Order** in `palace.html`. Visitors confirm one configured paid provider before that request. Archived or browser playback is available as fallback:
   `Fish Audio` → `OpenRouter Audio` → `DeepInfra Kokoro (hexgrad/Kokoro-82M)` → `Azure Storage MP3` → `Browser SpeechSynthesis`.
2. **Secrets handling**. Static pages receive no server API keys. A visitor can supply their own playback key through the existing voice settings and confirm each paid play request.
3. **Azure Storage**: Kokoro MP3 recordings are stored in `deliverypilot-rg / dpprojects / memory-palace-audio`.

---

## 6. Feedback Collection

- Per-stage ratings (`🔥 Vivid`, `👍 Clear`, `✏️ Needs Tweak`) and notes are persisted in `localStorage` (`memory_palace_feedback_v1`) and shared across `palace.html` and `story.html`.
- `palace.html` provides **Stage-by-Stage Feedback** with **Bulk Feedback** (apply one note or `1: ...`..`7: ...` numbered lines to all 7 stages), **Copy All Feedback**, and **Download JSON**.

---

## 7. Build, Deploy & Verify

```bash
# Local preview (port > 30000)
python3 -m http.server 30087
open -a "Google Chrome" http://localhost:30087

# Deploy to Fly.io
fly deploy --yes
```


## Practice cut and recall

- Baseline 6/7. Prioritize the oak dining table → marble kitchen island → bookshelf handoff.
- Review seven location anchors and fourteen paired storyboard frames. Approve each proposed image, audio, or video batch before generation.
- Start with a 480p Kling 4.5 Preview practice cut of up to 45 seconds. Revise weak cues at 480p and submit targeted retakes for approval.
- Keep the 480p movie when two delayed, unaided attempts reach 7/7 in order. Consider 1080p only for a specific need and with separate approval.
- Invite the learner to supply seven unfamiliar technical words after the basic recall target is met.

[Palace overview](../palaces/seven-objects/index.html) · [Project template](../templates/palace-spec.md) · [Production skill](../skills/memory-palace/SKILL.md)

[Objective and key results](../palaces/seven-objects/objectives.html) tracks palace iteration and delayed recall.
