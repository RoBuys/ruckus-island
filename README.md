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

## Status: v0.3, the whole story

The complete adventure is playable, from the Prologue to the epilogue, in 18 scenes:

| Part | Where | What happens |
| --- | --- | --- |
| Prologue + Act I | Quay, square, tavern, Bureau | Barnaby is officially dead. Get fined to prove he's alive. |
| Interlude | Town hall, all of Port Ruckus | Aunt Ursula explains the Great Stamp. Gather a crew and fit out the *Second Wind*. |
| Act II | Five islands, by ship (a short sailing scene between them; click to skip) | One piece of the Stamp on each: the Isle of Sighs, Noonday, Counter Rock, Echo Reef, Lost Property Atoll. |
| Act III | The Eternal Palms Club | Robbed and parked in an all-inclusive resort you can't leave. Read the rules. All of them. |
| Act IV | Smarm's showroom + the hold | Play as Ysaline and Barnaby in turn (⇄ button) to crack Smarm's safe. |
| Act V | The volcano archive | Shrink through the small print, past the cookie banners, into Smarm's oldest memory. |
| Act VI | The ceremony | A duel of compliments, a contract nobody reads, and one Stamp to set things right. |

Side quests: seven dishes for the constable, five opinions on the statue's chin, and
30 rare crumbs for Gustave the crab, who notarises a second ending. On the five islands of
Act II, Smarm's flyers, a bottle of rejected poems, sleep-talking islanders, a queue of ghosts
and a register of lost things tell more of the story, for those who look.

It is a compact version of the design doc: shorter than the 12–15 hours it plans, with fewer dialogue branches.

<details>
<summary>Walkthrough of Act I (spoilers)</summary>

1. Talk to the clerk in the Bureau, then bite the counter: only the living can be fined.
2. Take a brochure from the stand on the quay and give it to the goat. Pick up the goat.
3. In the tavern, pick up the wobbly chair to get a chair leg. Ask Meg for soup, then tell her you're dead.
4. Give the chair leg to the old sailor on the quay: he gives you his spyglass.
5. Use the spyglass on the constable: he only writes tickets while digesting.
6. Use the goat on the no-parking zone, give the soup to the constable: you get a fine.
7. Give the fine to the clerk.

The whole solution, act by act, is the script in `tools/playthrough.js`.

</details>

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (http://localhost:5173 by default).

`npm run build` type-checks and produces a static site in `dist/`, ready for itch.io,
GitHub Pages or Vercel.

Loading: the game starts as soon as the models of the first scene have arrived; the others keep
downloading in the background, and a scene that needs one still on its way waits for it.
Three.js is built into a file of its own, so it stays in the browser's cache across game updates.

## Controls

- Click a verb, then an object. For "Use X with Y" / "Give X to Y": verb, item, then target.
- Right-click = Look at.
- Click to skip a line of dialogue.
- **Open** on an inventory item reads it (rules, certificates, contracts); "Use" one item on
  another combines them. Your own character can be a target too ("Use moustache on Barnaby").
- **⇄** (in Act IV) switches between Barnaby and Ysaline. Each keeps their own place.
- **♪** (bottom bar) or **M**: sound on, music off, or silent.
- Documents open in a reader: Next / Previous or the arrow keys, Esc to stop reading.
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
- an HTML interface on top: verbs, inventory, dialogue choices, floating speech;
- sound made in the browser with the Web Audio API, no audio files: an original music theme per area,
  sea, gulls, tavern murmur and other ambience, footsteps that match the floor, and a babbling
  "voice" for each character.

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
    audio.ts       sound engine: ambience, effects, footsteps, voices
    music.ts       music sequencer and synthesised instruments
    menu.ts        Save / Load window
    saves.ts       autosave, save slots, export and import
    types.ts       Scene, Hotspot, Item, DialogueOption
    geometry.ts    walk areas (convex polygons on the ground)
  content/         the game itself
    characters.ts  which model plays whom, their build, what they wear
    wardrobe.ts    hats, glasses, beards and flowers made from simple shapes
    items.ts       inventory items, their icons, combinations and documents
    self.ts        clicking on your own character
    sets.ts        shared sets: sea and sky moods, islands, jetty, crabs, crumbs
    quests.ts      side quests and the insult duel's lines
    lore.ts        optional story on the islands: Smarm's flyers, things to read
    dressing.ts    set dressing made in code: sand and surf, grass, flowers, bunting,
                   string lights, rugs, paintings, plants, rocks, crates, stars
    sound.ts       music themes, character voices, each scene's sound
    props.ts       objects built from shapes (goat, parasol, chairs, lamps)
    scenes/        one file per scene: set, camera, hotspots, puzzles, dialogues
public/models/     glTF models (CC0)
tools/
  playthrough.js   plays the whole game automatically, as a regression test
```

Adding a scene: create `src/content/scenes/<name>.ts` exporting a `Scene`, add it to `src/main.ts`,
and link it with a hotspot that has `exitTo`.

In dev mode the game object is available in the browser console as `window.game`
(for example `game.goto('tavern', {x: 0, z: 1})`). Ground positions are in metres.

To test the whole story after a change, start a new game in dev and run in the console:

```js
const { playthrough } = await import('/tools/playthrough.js'); await playthrough();
```

It plays every act through the game's own scripting, checks the key milestones and reports
`OK` per act, or the step that failed with the last lines of dialogue. `playthrough(['Act V'])`
runs one act, and `resumeAfter('Act IV')` restores the state a previous run saved after that act.

The full story is based on the "Escape from Ruckus Island" design doc.

## Credits and licence

Code: [MIT](LICENSE).
3D models: [Pirate Kit](https://quaternius.com/packs/piratekit.html) by Quaternius,
[CC0](public/models/LICENSE.md).
