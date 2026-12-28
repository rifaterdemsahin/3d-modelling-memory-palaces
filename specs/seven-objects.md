# Master Specification — 3D Memory Palace (`seven-objects`)

This specification defines the architecture, gap analysis, single source of truth, spatial encoding design, recall testing engine, cost controls, and measurable acceptance criteria for the **7-Word 3D Memory Palace** (`palaces/seven-objects`).

---

## 1. Objective & Baseline

- **Objective**: Develop the learner's ability to remember information through a reusable, interactive 3D memory palace that can be built, experienced, evaluated, and continuously improved.
- **Recorded Baseline (2026-12-26, Offline Shower Test)**: **6/7** recalled in order (`Compass`, `Lantern`, `Telescope`, `Hourglass`, ~~`Teapot`~~, `Violin`, `Key`).
  - **Root Cause**: The learner relied primarily on the narrative story and insufficiently on spatial locations, skipping the **White Marble Kitchen Island** (Anchor 5) between the **Oak Dining Table** (Anchor 4) and the **Reading Alcove Bookshelf** (Anchor 6).
- **Key Results**:
  - **KR1**: Build a reusable memory palace creation and iteration workflow.
  - **KR2**: Associate every word with a distinct, permanent spatial location.
  - **KR3**: Complete a measurable feedback, revision, and retesting cycle.
  - **KR4**: Recall 7/7 words in order without assistance on two delayed attempts.
  - **KR5**: Retain the sequence after seven days.
  - **KR6**: Transfer the technique to seven unfamiliar technical terms (**LOCKED** until KR4 & KR5 mastery).

---

## 2. Gap Analysis & Objective Alignment Matrix

| Requirement | Current Implementation (v1.0) | Evidence | Missing Functionality | Impact on Recall | Recommended Fix | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| Consistent spatial narrative | Wolf story in `palace.html`, `story.html`, `storyboard.html` vs. spatial route in `index.html`, `script-feedback.html` | `palace.html` spawns wolf meshes; `script-feedback.html` uses spatial cues | Single unified spatial narrative with v1.0 preserved for comparison | **High** — story-only chaining caused Beat 5 skip | Unify on spatial route in `palace.json` v2.0; add v1.0/v2.0 toggle in `palace.html` | P0 | All pages read from `palace.json` v2.0; v1.0 wolf mode preserved as toggle |
| Single source of truth | Data duplicated across 14 HTML files and `parts.json` | Hardcoded arrays in `palace.html`, `architecture.html`, `script-feedback.html` | Central `palace.json` driving pages & tests | **High** — edits drift between script, storyboard, and 3D scene | Create `palace.json` + `assets/palace-store.js` | P0 | `palace.json` matches `parts.json` 3D coordinates 7/7; automated test passes |
| Strong spatial encoding (Beat 4→5→6) | Teapot sits statically on marble island; no 2D floor plan | `parts.json` `mem-5-teapot` has no steam/sound/threshold cue | Continuous first-person cues, steam plume, kettle whistle, 2D floor plan | **Critical** — directly addresses the forgotten 5th word | Add 3D steam plume + optional whistle audio + synced 2D SVG floor plan + practice modes | P0 | 3D scene & 2D floor plan support Guided, Independent, Location-only, Object-hidden, Forward, Reverse, Random |
| Genuine recall testing engine | Free-text `<textarea id="n0">` in `video-feedback.html` | `video-feedback.html` line 32 | Blinded testing UI, timers, intervals, error classification, offline log | **Critical** — impossible to measure KR3/KR4/KR5 objectively | Build `recall-test.html` with blinded slots, interval tracking, auto-scoring, offline shower log | P0 | Tests hide answers/clues; auto-computes order, spatial accuracy, transpositions, weak anchors |
| Consolidated feedback & prompt export | 5 separate `localStorage` keys across pages | `review.js`, `palace.html`, `script-feedback.html`, `storyboard-feedback.html`, `video-feedback.html` | Unified store, priority/status, screenshots, Codex prompt export, backup/restore | **Medium** — slows iteration cycle | Upgrade `review.js` + `palace-store.js` + `feedback.html` with migration & prompt generator | P1 | Legacy keys auto-migrated; "Copy improvement prompt" includes objective, evidence, quote, files, criteria |
| Learning dashboard & dynamic stages | Static links on root `index.html`; static text on `stages.html` | `index.html` (45 lines), `stages.html` (23 lines) | Live evidence-derived metrics, retention chart, KR progress, next action | **Medium** — learner cannot see progress or next step | Turn `index.html` into live dashboard powered by `palace-store.js` | P1 | Dashboard displays real baseline (6/7), weakest anchor (Teapot), KR1–KR6 status, next test |
| Self-learning feedback loop | Static numbered list in `self-learning.html` | `self-learning.html` | Structured 11-step loop: failure → hypothesis → costed fix → approval → retest | **High** — no link between forgotten word and targeted regeneration | Build interactive 11-step loop in `self-learning.html` | P1 | Learner can log Beat 5 failure, approve targeted change, compare v1.0 vs v2.0 |
| Approved visual assets & 480p video | Schematic CSS/SVG frames; 480p movie not yet generated | `storyboard-feedback.html` CSS boxes; `video-feedback.html` local file input | Explicit batch approval workflow; locally downscaled 480p Muse Video 2 cut | **Medium** — awaits user approval | Keep generation gated behind explicit approval; provide 3D/SVG preview & approval log | P1 | Zero unapproved API calls; cost tracker separates estimated vs actual spend |
| Cognitive science grounding | Brief `why.html` and `why-storyboard.html` | `palaces/seven-objects/why.html` | Dedicated pages for all 9 mechanisms with primary citations | **Medium** — clarifies why features exist and what needs testing | Create 9 methodology pages under `palaces/seven-objects/methodology/` | P2 | All 9 mechanisms have dedicated pages with citations, feature mapping, and testable assumptions |

---

## 3. Repository Architecture

```text
3d-modelling-memory-palaces/
├── index.html                          # Live Learning Dashboard & Palace Directory
├── assets/
│   ├── palace-store.js                 # Single-source loader, localStorage migration, scoring, backup/restore
│   ├── review.css                      # Consolidated feedback drawer & highlight styles
│   └── review.js                       # Upgraded cross-page feedback, prompt generator & screenshot support
├── specs/
│   └── seven-objects.md                # This master specification
├── templates/
│   └── palace-spec.md                  # Reusable template for future palaces
├── skills/                             # Reusable agent & workflow skills
├── tests/
│   └── verify_palace.py                # Automated integrity, coordinate, link & secret checks
└── palaces/
    └── seven-objects/
        ├── palace.json                 # Single source of truth (v2.0.0 + v1.0.0 history)
        ├── parts.json                  # 56-part millimeter 3D architectural blueprint
        ├── index.html                  # Palace overview
        ├── palace.html                 # 3D Three.js palace + synced 2D floor plan + practice modes
        ├── recall-test.html            # Blinded recall testing engine + offline logger
        ├── self-learning.html          # 11-step failure-to-revision loop
        ├── feedback.html               # Centralized feedback hub + Codex prompt exporter
        ├── architecture.html           # Interactive 12-stage bidirectional workflow + 2D diagram
        ├── objectives.html             # KR1–KR6 tracker (KR6 locked until mastery)
        ├── stages.html                 # Dynamic stage status (Planned/Implemented/Tested/Approved/Mastered)
        ├── costs.html                  # Provider cost calculator & ledger (DeepInfra + fal.ai)
        ├── script-feedback.html        # Stage 3 script review
        ├── storyboard-feedback.html    # Stage 4/5 paired frame review
        ├── video-feedback.html         # Stage 7 480p video review & timestamped notes
        ├── story.html                  # Full story & Azure Kokoro audio archive
        ├── storyboard.html             # Original v1.0 storyboard (preserved)
        ├── why.html                    # Cognitive science overview & links
        ├── why-storyboard.html         # Eyes-closed recall analysis
        └── methodology/                # 9 dedicated cognitive science pages
```

---

## 4. Cost & Approval Policy

1. **Zero unapproved generation**: Never call paid image, narration, or video APIs without explicit user approval for the specific batch, beat IDs, model, quantity/seconds, and cost cap.
2. **480p-first strategy**: Test the problematic kitchen transition (Beats 4→5→6) first, then approve a locally downscaled 480p Muse Video 2 practice cut (up to 45s, ~$3.60). Keep 480p if KR4/KR5 are achieved; consider 1080p only with separate approval.
3. **No client secrets**: Never embed provider credentials in HTML, JS, JSON, or Git history.

---

## 5. Acceptance Criteria for Definition of Done

1. `palace.json` is the single source of truth and matches `parts.json` coordinates for all 7 stations.
2. Every page loads `palace-store.js` and `review.js`, preserving existing bookmarks and migrating legacy `localStorage` feedback without data loss.
3. `palace.html` provides continuous first-person navigation, enhanced Beat 5 (Teapot) steam/whistle/marble cues, a synchronized interactive 2D floor plan, and all 7 practice modes.
4. `recall-test.html` hides answers/clues during testing, logs both app-administered and offline real-world attempts, and auto-calculates scores without fabricating results.
5. All 9 cognitive methodology pages exist with primary citations and testable assumptions.
6. Automated tests pass, changes are committed, pushed to `main`, deployed to Fly.io, and verified live.

## Muse production budget

Use fal Muse Image 2 for seven frame pairs ($0.14 per pass, $0.56 for 56 candidates). Muse Video 2 produces seven 720p shots of 6, 6, 6, 6, 8, 6 and 7 seconds ($3.60). Export 480p locally. Review beats 4–6 first and reuse approved shots. Get separate approval for each batch and retry.

## 🐺 Comic frame review v2

All 14 still prompts were approved. Each new start and end frame begins in review. Compare with v1 in the version menu and check the extra mouth in the Key opening before approving video. Carry forward edited narration. Keep notes and decisions with their image version. Collect feedback before requesting any retries or 480p practice video.

The v1 archive contains 14 PNG originals, 14 WebP copies and a checksum manifest under memory-palace-frames/seven-objects/wolf-and-girl/v1/. Azure returned 403 until Storage Blob Data Contributor access propagated at the container scope. Use a short-lived container credential through Key Vault. Verify each download against the source bytes and preserve previous version paths.

### 🔑 Key correction and Google Flow

All 14 v2 PNGs and the checksum manifest were verified in the private v2 archive before correcting Key start. Its third version removes the extra mouth. The other 13 frames remain unchanged. The published ZIP pairs numbered start and end PNGs with default motion prompts, still prompts and narration. Save edited prompts and narration separately. Verify both downloads and compare Key history after deployment. No video has been authorized.

### 📦 Frame review v2.2

Keep the 37 published files at the ZIP root. Give each scene a numbered filename prefix. List its exact start and end PNG filenames in Google-Flow.txt, the scene motion prompt, the copy action and the edited prompt export. Preserve the v2.1 download and browser edits.

### 🎬 Google Flow guide v2.3

Use Google-Flow.txt as the shot list. Attach one start and end pair at a time. Copy for Flow includes the scene’s editable style and motion text. Copy with filenames includes the file mapping too. Keep the guide in README.txt and on Frame Review. Separate approval is required for video and retries.

### 🎙️ Flow narration and sound effects

Each complete prompt includes the camera action, the latest two spoken lines in order, and scene-specific effects mixed below the voice. Copy for Flow omits filenames. Copy with filenames and the edited download retain both names. The published Google-Flow.txt and ZIP contain the same defaults. Check all seven previews against the text, edit a spoken line and an effect, reload and verify the edited export. Test local and hosted downloads. These are text instructions only.

### 🎥 Seven-clip practice cut

HyperFrames 0.10.80 assembled the supplied Google Flow footage at 24 fps. Seven 4-second chapters run in recall order. The first assembly used two temporary Lantern stills. The complete release uses Girl_lifting_lantern_in_room_6097fcdc.mp4 at 00:04–00:08 with original audio. Telescope and Violin arrive in reverse storyboard order. Preserve their playback direction and recorded audio. The page defaults to 480p and offers the source-resolution 720p master. Check the film before revealing chapter names.

### 🎙️ Guided recall edition

Use the existing footage and the nine approved lines in edits/seven-objects/guided. George (HyperFrames Kokoro bm_george, en-GB, speed 0.96) reads the opening, one explanation per location and the closing question. The original Flow speech ends mid-phrase in Lantern, Hourglass, Teapot, Violin and Key. Fade these audio tails before the fragments and keep all 96 picture frames per shot. The two voices take turns. The player and MP4 use the same chapter starts. Preserve original-film.html for practice without hints. Future media changes require approval.

### 📝 Guided review

The guided review belongs to film revision 9f31643. Use the chapter starts in edits/seven-objects/guided/chapters.json and the audible girl lines from the finished cut. Compare the previous cue, the new narrator line and the girl's reply. Edits stay in browser storage. Collect all feedback includes nine sections, original wording for changed fields, timestamped notes, overall comments and saved page highlights. A chapter decision never triggers media generation.

When the film changes, refresh the review timeline, dialogue and draft storage key together. Verify all nine seeks, the transition into Lantern, independent narration and caption edits, persistence on reload, mobile width and copy/download parity.

### 💬 Pause and comment

Pausing the film or reaching a chapter boundary focuses the comment field and displays the playback time and chapter. Pausing to edit narration leaves the cursor in the editor. Comments keep their original timestamp, even while reviewing a lead-in. Save on input and support multiple comments at one time. Verify that both collection buttons include the last typed note, timestamps sort by film time, and local drafts survive reload. Resume followed by a rapid pause can interrupt the browser play promise. Handle that interruption without losing the draft.

### 🐺 Guided v2 reference pack

The review requested a highlighted Remember, animated chapter emoji, clearer Compass and Hourglass narration, corrected Telescope and Violin action, tighter framing to exclude the wolf’s limbs, and an ordered recall challenge before asking viewers to write. For each source clip extract the first, middle and last story frames. Use reverse picture order in the reference sequence for Telescope and Violin. Keep the girl's speech forward. Pair the references by filename and inspect cropped limbs, focus and continuity. Include the four character views, story prompts, Flow replacement directions and proposed narration in the ZIP. The prompt panel does not call a generation service.
