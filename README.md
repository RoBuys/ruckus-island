# Escape from Ruckus Island

[![Latest tag](https://img.shields.io/github/v/tag/RoBuys/ruckus-island?label=version&color=e8c46a)](https://github.com/RoBuys/ruckus-island/tags)
[![License: MIT](https://img.shields.io/github/license/RoBuys/ruckus-island)](LICENSE)
![Platform: web browser](https://img.shields.io/badge/platform-web%20browser-4285F4?logo=googlechrome&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r187-000000?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Language: English](https://img.shields.io/badge/language-English-blue)
![Models: CC0](https://img.shields.io/badge/3D%20models-CC0%20Quaternius-2ea44f)
[![Last commit](https://img.shields.io/github/last-commit/RoBuys/ruckus-island)](https://github.com/RoBuys/ruckus-island/commits/main)

A comic 3D point-and-click adventure that runs in the browser.

**▶ Play it: https://ruckus-island.vercel.app**

Captain Barnaby Shortrope comes home from his honeymoon to find he is officially dead,
his house sold as a timeshare, and the whole island next on the list.

## Status: prototype v0.2 (3D)

Playable: **Prologue + Act I** ("proving you're alive"), four scenes:

| Scene | What happens |
| --- | --- |
| Port Ruckus quay | Intro, the memorial statue, the goat, old Gaffer and his spyglass |
| Town square | The Bureau, the town hall's no-parking zone, Constable Bramble |
| The Touchy Herring | Touchy Meg, chili soup, a wobbly chair |
| Bureau of the Living and Similar | Mr Quibble the clerk, and the end of Act I |

<details>
<summary>Walkthrough (spoilers)</summary>

1. Talk to the clerk in the Bureau, then bite the counter: only the living can be fined.
2. Take a brochure from the stand on the quay and give it to the goat. Pick up the goat.
3. In the tavern, pick up the wobbly chair to get a chair leg. Ask Meg for soup, then tell her you're dead.
4. Give the chair leg to the old sailor on the quay: he gives you his spyglass.
5. Use the spyglass on the constable: he only writes tickets while digesting.
6. Use the goat on the no-parking zone, give the soup to the constable: you get a fine.
7. Give the fine to the clerk.

</details>

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (http://localhost:5173 by default).

`npm run build` type-checks and produces a static site in `dist/`, ready for itch.io,
GitHub Pages or Vercel.

## Controls

- Click a verb, then an object. For "Use X with Y" / "Give X to Y": verb, item, then target.
- Right-click = Look at.
- Click to skip a line of dialogue.
- **Save / Load** (button next to the verbs, or Esc): 6 save slots with a picture of the scene,
  plus an autosave after every action. Saves stay in your browser; "Export saves" writes them
  to a file and "Import saves" brings them back, on another browser or computer.
  "New game" (in the same menu) starts over.

## How it's built

TypeScript + Vite + [Three.js](https://threejs.org). Full 3D scenes seen through fixed,
gently panning cameras, in the tradition of classic adventure games:

- animated, skinned characters (idle, walk, gestures) and props from Quaternius's CC0 Pirate Kit;
- physical sky with clouds, image-based lighting, soft shadows, animated water, flickering lamps,
  fire and dust particles;
- post-processing: hover outline, bloom, colour grading and vignette;
- an HTML interface on top: verbs, inventory, dialogue choices, floating speech.

```
src/
  engine/          generic 3D point-and-click engine
    game.ts        loop, input, verbs and inventory, speech, dialogues, save
    world.ts       renderer, camera and post-processing
    runtime.ts     one scene's 3D set: builders for models, lights, particles, sky; click areas
    actor.ts       animated characters: walking, turning, gestures
    assets.ts      model loading and procedural textures (planks, cobbles, tiles, signs)
    water.ts       sea shader
    ui.ts          HTML interface
    menu.ts        Save / Load window
    saves.ts       autosave, save slots, export and import
    types.ts       Scene, Hotspot, Item, DialogueOption
    geometry.ts    walk areas (convex polygons on the ground)
  content/         the game itself
    characters.ts  which model plays whom, speech colours
    items.ts       inventory items and their icons
    props.ts       objects built from shapes (goat, parasol, chairs, lamps)
    scenes/        one file per scene: set, camera, hotspots, puzzles, dialogues
public/models/     glTF models (CC0)
```

Adding a scene: create `src/content/scenes/<name>.ts` exporting a `Scene`, add it to `src/main.ts`,
and link it with a hotspot that has `exitTo`.

In dev mode the game object is available in the browser console as `window.game`
(for example `game.goto('tavern', {x: 0, z: 1})`). Ground positions are in metres.

The full story (Acts I to VI) is in the "Escape from Ruckus Island" design doc.

## Credits and licence

Code: [MIT](LICENSE).
3D models: [Pirate Kit](https://quaternius.com/packs/piratekit.html) by Quaternius,
[CC0](public/models/LICENSE.md).
