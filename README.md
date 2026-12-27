# 3D Modelling Memory Palaces — 7-Word Proof of Concept

**Live Demo on Fly.io:** [https://memory-palace-3d.fly.dev](https://memory-palace-3d.fly.dev)  
**Storyboard:** [https://memory-palace-3d.fly.dev/storyboard.html](https://memory-palace-3d.fly.dev/storyboard.html)  
**Read Story Document:** [https://memory-palace-3d.fly.dev/story.html](https://memory-palace-3d.fly.dev/story.html)  
**Why We Use Memory Palaces:** [https://memory-palace-3d.fly.dev/why.html](https://memory-palace-3d.fly.dev/why.html)  
**Full Story Audio (Azure Storage):** [full-story.mp3](https://dpprojects.blob.core.windows.net/memory-palace-audio/full-story.mp3)  
**Project Specification:** [SPECIFICATION.md](specs/seven-objects.md)

An interactive 3D Memory Palace (Method of Loci) proof of concept built inside a furnished architectural house, following the workflow in [`SKILL.md`](skills/3d-house-website/SKILL.md).

## The 7 Words & Storyline Flight

Fly smoothly through the house interior in order—each word is anchored to a physical 3D object on a piece of furniture:

1. **COMPASS** *(Entry Foyer — Walnut Console Table)*: You step through the oak front door. A spinning brass **compass** snaps its needle sharply toward the fireplace.
2. **LANTERN** *(Fireplace Hearth — Oak Mantel)*: Following the needle, you light an amber **lantern** on the mantel; its beam sweeps across to the north window.
3. **TELESCOPE** *(North Window Nook — Brass Tripod)*: Looking through the **telescope**, you zoom straight onto the center of the oak dining table.
4. **HOURGLASS** *(Dining Room — Solid Oak Table)*: A glass **hourglass** pours its final grains of sand, triggering a sharp whistle from the kitchen.
5. **TEAPOT** *(Kitchen Island — Carrara Marble Top)*: A copper **teapot** whistles on the marble island, sending a ribbon of steam across to the bookshelf.
6. **VIOLIN** *(Reading Alcove — Instrument Stand)*: A mahogany **violin** hums a resonant chord that pops open a secret latch on the study desk.
7. **KEY** *(Study Desk — Writer's Oak Desk)*: Inside sits a heavy golden **key**, locking the 7-word chain into memory: **Compass → Lantern → Telescope → Hourglass → Teapot → Violin → Key**.

## How It Was Created

1. **Blueprint (`parts.json`)**: Following `SKILL.md`, every structural element (site plot, concrete foundation, 5 oak floor bays, stucco walls, glass windows, timber roof beams, slate roof slopes), interior furniture piece, and the 7 memory items was modeled with millimeter dimensions (`realSizeMm`, `positionMm`, `rotationDeg`, `group`, `buildOrder`, `material`, `colorHex`, `sitsOn`, `arrivesFrom`, `whatItDoes`). All **56 entries** in `parts.json` map 1:1 to **56 3D objects** in the scene.
2. **3D Engine (`palaces/seven-objects/palace.html`)**: Rendered in Three.js with physically-based materials, soft shadows, a warm interior lantern light, and a golden spline connecting Stations 1–7.
3. **Dual Modes**:
   - **Story Flight**: Guided damped camera flight inside the house with Play/Pause, Next/Prev, Roof Cutaway toggle, and Quiz Mode (blurs words for active recall).
   - **Build Order**: Scrub or animate all 56 parts arriving from their `arrivesFrom` vectors in `buildOrder`, and click any part to inspect its dimensions and purpose.
4. **Deployment**: Served via Caddy in a lightweight container (`Dockerfile` + `fly.toml`) and deployed to Fly.io.

## Run Locally

```bash
python3 -m http.server 30087
open -a "Google Chrome" http://localhost:30087
```


## Add a palace

1. Copy [the spec template](templates/palace-spec.md) into `specs/<palace-slug>.md`.
2. Follow [the memory palace skill](skills/memory-palace/SKILL.md) and put the learner-facing pages and scene files in `palaces/<palace-slug>/`.
3. Add the palace to [the directory](index.html) and add a link back from its overview. Use relative paths for links within a palace.
4. Serve the repo root with `python3 -m http.server 8080` for a local check. The Docker build includes every palace folder, plus specs, templates and skills.
