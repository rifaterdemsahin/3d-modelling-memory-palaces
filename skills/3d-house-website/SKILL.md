---
name: 3d-house-website
description: Builds a one-page website where a detailed 3D house comes apart and builds itself again as the visitor scrolls. Use when someone wants a scroll-driven 3D house, an exploded-view building site, or a premium website for a home builder, remodeler, roofer or pool company.
---

# 3D house website

The scroll bar is the build schedule. The page opens on a finished house. Scroll down: it comes apart to an empty plot, then grows back piece by piece. Scroll up: the same thing in reverse.

Our example: a luxury Florida home with a pool, 412 separate parts, one web page.

## Before you start
Ask for these. Use a marked placeholder for anything missing.
- Company name, city and main service
- House style (example: modern Florida home, two floors, pool, tile roof)
- Real photos, logo and contact details
- Where the quote form must send its answers

## Prompt 1: the house

```text
Make a detailed, realistic 3D model of a [luxury modern Florida home with a pool]. It is the star of a website for a [home builder]. As people scroll, it comes apart and builds itself again. Nobody will 3D print it or build from it.

- Research how a real house of this type is built in this area. Use the true build order.
- Make every beam, truss, window and row of tiles its own part. Aim for 150 to 400 parts.
- Groups in build order: site, foundation, pool, ground floor, upper floor, roof, outside finish, pipes and cables, interior, garden.
- Every part touches what holds it up. No part floats or cuts through another by accident.
- Use real materials: stucco, stone, wood, glass, tile, water. No plain toy colors.
- Build the simple shape first. Look at it from all sides. Then add detail one group at a time.

Write a parts.json with one entry per part: id, name, group, buildOrder, material, colorHex, realSizeMm, positionMm, rotationDeg, sitsOn, arrivesFrom, and whatItDoes (one short sentence a homeowner understands). The parts in the file must match the parts in the model. Count both and tell me the two numbers.
```

## Prompt 2: the website

```text
Build a one-page website for [company name]. The star is the 3D house in this folder. parts.json describes every part.

THE SCROLL
1. Open: the finished house at dusk, lights on. One headline, one sentence, one button: Get a quote.
2. Apart: the house spreads in the air, holds, then leaves. An empty plot in the morning.
3. Foundation  4. Pool  5. Ground floor  6. Upper floor  7. Roof  8. Glass and outside walls
9. Inside the walls: the walls turn clear, and the pipes and cables draw themselves.
10. Kitchen: a close view.
11. Handover: garden, water, dusk, lights on. It matches the opening picture.

HOW PIECES MOVE
- Each piece comes from its arrivesFrom direction, in buildOrder, the way a crew would place it.
- Similar pieces follow each other with a small delay. Heavy pieces move slower.
- Only the scroll position controls the build. If the visitor stops, the build stops.

CONTROLS
- Drag to turn the house. On a phone, a sideways drag turns it and a vertical swipe scrolls the page.
- Click a piece: it slides out and shows its name, real size and job.
- A small floor switch jumps to each floor. An Explore button at the end gives full control.

AFTER THE HOUSE
What they build, how a project runs, project photos, questions and a quote form. Mark every missing photo and contact detail as a placeholder. Do not invent reviews, awards, prices or numbers.

LOOK
Real daylight that moves from morning to dusk. A quiet page: near-white, dark text, one accent color. One sans-serif family. Text sits beside the house, never on it. No neon, glass cards, gradient text, particles or stock icons.

BUILD
Vite, Three.js and GSAP ScrollTrigger. One fixed canvas behind real HTML text. One timeline reads parts.json and moves every piece. Compress the model.

ORDER
1. Gray blocks with the full scroll, drag and click. Show me, then wait for my OK.
2. Real pieces, materials and light.
3. Text, form, phone layout and speed.
```

## Prompt 3: check it

```text
Open the site in a real browser. Take screenshots of every chapter at 1440 x 900 and 390 x 844. Fix what looks wrong.
- The last chapter matches the first.
- Scroll down fast, then up fast. Nothing is left behind.
- No text covers the house. No sideways scroll on a phone.
- Aim for 60 frames per second on a laptop and 30 on a phone.
- A still picture shows while the 3D loads.
- The page works with reduced motion, without WebGL and with a keyboard.
Give me the frame rate and download size you measured, and a list of what is still not right.
```

## Prompt 4: make it a client's site

```text
Turn this into the website of [company name], a [service] company in [city].
- Use only the facts, photos and logo in the folder "client". List what is missing.
- Take the accent color from their logo.
- Make the chapter for their main service the longest, with the closest camera.
- Write the text around the questions their customers ask before they buy.
- Send the quote form to [email or form service].
- Run every check again and show me the screenshots.
```

## What we learned
- Get the motion right with gray blocks first. Detail does not save bad motion.
- Say "realistic" and name the exact house style. A plain request gives a plain house.
- Give separate agents separate jobs: structure, roof, interior, garden, website.
- Ask for a second pass that only looks for faults. Ours found hidden ones.
- Open the site through a local web address. Browsers block the 3D files when you open index.html directly.

## Limits to say out loud
- The house is a picture for a website, not a building plan. An engineer must design a real house.
- The quote form sends nothing until you connect it.
- Pictures of the model are not real projects. Use real photos on a client's site.
