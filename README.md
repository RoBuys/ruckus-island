# Escape from Ruckus Island

A comic point-and-click adventure that runs in the browser.

Captain Barnaby Shortrope comes home from his honeymoon to find he is officially dead,
his house sold as a timeshare, and the whole island next on the list.

## Status: prototype v0.1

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
- Progress is saved automatically in the browser (localStorage). "New game" resets it.

## How it's built

TypeScript + Vite, no game engine: a 320x200 canvas scaled 3x, with all graphics drawn in code
for now (no image assets yet).

```
src/
  engine/          generic point-and-click engine
    game.ts        loop, input, verbs/inventory UI, walking, speech, dialogues, save
    types.ts       Scene, Hotspot, Item, DialogueOption
    draw.ts        pixel drawing helpers and the generic character sprite
    geometry.ts    walk areas (convex polygons)
  content/         the game itself
    characters.ts  looks and speech colours
    items.ts       inventory items
    scenes/        one file per scene: background, hotspots, puzzles, dialogues
```

Adding a scene: create `src/content/scenes/<name>.ts` exporting a `Scene`, add it to `src/main.ts`,
and link it with a hotspot that has `exitTo`.

In dev mode the game object is available in the browser console as `window.game`
(for example `game.goto('tavern', {x: 120, y: 126})`).

The full story (Acts I to VI) is in the "Escape from Ruckus Island" design doc.
