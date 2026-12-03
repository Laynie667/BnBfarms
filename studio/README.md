# B&B outfit studio

An offline dressing room for Bondage Club, for our own use. It runs on this computer only and signs in to nothing.

> **The map studio (Nov 14, 2026)** lives beside it: double-click **`Start the map studio.bat`**, or open
> `http://localhost:4780/map` while the studio runs. The whole farm drawn by the game's own map code, with the bot's
> spots and zones on top: paint floors, walls, furniture and lighting; move blocks (spots and zones go along); keep
> stamps; check that every spot can be stood on; see what someone can see and hear from a square; design the glaze;
> keep whole **layouts** for events (race day, a trap maze) with their old versions. A layout goes into the farm room
> in two steps: its map with `/mappaste` (the studio copies it), then **`?layout <name>`** so the bot's spots and zones
> match (**`?layout back`** undoes it; proprietors only). Layouts are kept in `studio/maps/` and never go on GitHub:
> they know where every trap is. The code is TypeScript in `studio/map/src` (built by the server when the page asks),
> the first piece made the new way from docs/DIRECTION.md.

> **The trance editor (Nov 25, 2026)**: open `http://localhost:4780/trance` while the studio runs (on the bot's PC).
> The farm's trance library: labelled blocks (inductions, deepeners, convincers, suggestions, triggers, wakes) and the
> session recipes that put them together, with each block's levels, pace, beats (by band: delta, theta, alpha) and the
> look on the player's screen. A form for each block and the library's text side by side: write it either way, or paste
> a script in. **Try it** plans the session the bot would run for somebody and plays it sped up, with its look and beats.
> **Save** keeps it in `studio/trance/library.txt` (the last 30 saves in `studio/trance/old/`); **Push to the bot**
> makes it what the bot runs: its tab looks every minute, or say `?trancelib pull`. `studio/trance/` never goes on
> GitHub. The format is in `shared/trance-script.js`; the starter library in `shared/trance-starter.js`.
> Part 2 (Nov 25): two more kinds, **slip** (what comes out of a player's mouth in place of their own words when their
> speech gets hijacked) and **nudge** (the farm's whispers through the day), each with a **Pull** slider for how built
> up the farm's pull has to be first. Triggers can use the farm's own steps too: moo, stall, beg, dose.
> Part 3 (Nov 25): **compulsion** blocks (what sets them off, how likely, and what they do) and **hangon** blocks (an
> effect that stays a while after the session, and for how long).
> **The visor list** (Nov 25): tick **for visors** on the sessions crafters may pick for a farm visor, keep **picture
> sets** in the Visor list panel, and **Publish for visors**: it writes `public/visor/` (only those sessions, their trance
> blocks and the sets) and sends just those files to GitHub (`tools/publish-visor.mjs`), where every Companion reads them.
> Don't publish while a release is runnin'.
> **The farm's pictures**: drop .png .jpg .gif or .webp files in `public/visor/pictures/` (keep them small; slow GIFs
> only). The Visor list panel shows them; a click adds one to the set you're editing. Publish for visors sends them to
> GitHub. GitHub doesn't allow pornographic pictures, and character pictures never go there: explicit ones go on an adult
> image host and into a set as links. Restart the studio after an update so its newest parts are runnin'.

It does not imitate the game. It loads the game's own item list and drawing code, from the live game's own site or
from a copy of the game, and has that draw a character. So an outfit, a restraint, a pose or a colour looks here the
way it looks in the game.

## Start it

Double-click **`Start the studio.bat`**. A small window opens (that is the studio running) and your browser opens
`http://localhost:4780/`. Close the small window to stop it.

It uses **the live game's own files**: each one is fetched from the game's site the first time the studio needs it
and kept in `studio/game-cache/<version>` (a session uses about 15 MB, not the whole game). It's the version players
are on, so the Echo clothing mod, made for that version, behaves as it does in the game. It finds the newest version
on the site by itself. It needs the internet the first time a file is wanted.

From the `farmhand` folder:

```bash
node studio/server.mjs live
```

`node studio/server.mjs live:R134` picks a version (with just `live`, the newest the site has: it asks after a range, so
a version the site has taken down doesn't stop it, as R132 did on Nov 18). With nothing after `server.mjs` it uses the developers' newer copy
in `reference/`, and any other copy works too:

```bash
node studio/server.mjs "C:\path\to\BondageClub" 4780
```

## Sharing it with a player

Everything it needs is in the repo; nothing of the game has to be downloaded first.

1. Install Node.js (the LTS version, from nodejs.org).
2. Download the repo (on GitHub: *Code*, *Download ZIP*) and unzip it.
3. Double-click `studio/Start the studio.bat`. On a Mac or Linux, run `node studio/server.mjs live` in the unzipped
   folder and open `http://localhost:4780/`.

What they save (the Save buttons) stays in their own `studio/fits`. In the game, their Companion's *Get my studio's
settings* reads it while the studio is running, and those settings replace the farm's look for them. Without a
studio, every Companion draws the farm's look, which the bot hands out.

It has to be opened through that address, not by double-clicking a file: a browser will not let a plain file load
the game's pictures into the drawing.

## What it does so far (step 1)

- Shows a character, drawn by the game's own code.
- **Outfit codes.** Paste the code WCE (`/exportlooks`) or BCX gives you, or the one the game's own wardrobe copies, and press *Put it on*. Only the slots the
  code names are replaced. *Copy this look as a code* gives one back, to paste into the game.
- **Body.** The six chest sizes, the four hip sizes, the three named skins.
- **Poses.** Arms, legs, all fours and hogtied.
- *Strip to bare* and *Start over*.

## Step 2: try anything on

- **Pick a slot, pick an item.** Every slot the game has (28 for restraints and toys, 48 for clothes and looks), with a
  box to narrow the list. Click an item to put it on, click it again to take it off. Hover for the game's own name
  for it, which is what the farm's gear lists use.
- **Colour it.** A colour picker tints every colour layer of what is on in that slot; one button puts the game's own
  colours back.
- **Wearing now** lists what is on, each with a ✕ to take it off.

## Step 3: the belly, with sliders

- **Belly** section: show or hide it, start from the small, medium or large shape, then drag: width, height, hang,
  left and right, up and down.
- **In front or behind.** Over the skin (standing), or behind the chest (all fours, hogtied).
- **Hanging or pressed flat**, with a slider for where the ground line cuts it.
- **A fit for each pose.** Standing, kneeling and the arms poses share one; all fours has its own; hogtied has its own.
  Change the pose and the sliders switch to that pose's fit.
- **Save all the fits** writes `studio/fits/belly.json`. They load again next time.
- It is drawn by the Companion's own belly code (`extension/src/belly.js`), so what you see is what the game will show.

## Step 4: fit what is worn

- Click a piece under **Wearing now** to pick it (the ✕ beside it takes it off). Clicking an item that is already on in
  the item list picks it too.
- **Sliders:** left and right, up and down, wider, taller, turn. They set the game's own item properties
  (`TranslationX/Y`, `ScaleX/Y`, `Rotation`), so the piece's art, colours and options are untouched.
- **The whole piece or one layer.** A belt's keyhole or lock can be moved separately from the belt.
- **Options.** For items that have variants (open back, closed back), buttons to switch.
- **Save this fit** keeps it for that piece, on that body (chest and hip size), in that pose, in
  `studio/fits/items.json`. It is put back whenever that piece is worn on that body in that pose again.
- The belly now goes on above all the skin, genitals included.

## Step 5: forward and back, and colours

- **In front of / behind other things.** *Back* and *Forward* move the picked piece, or the one layer you picked, a
  step earlier or later in the drawing order. The number is its place (bigger is in front); one button puts the
  game's own back. This sets the game's `OverridePriority`, and it is kept as part of a saved fit.
- **Colours.** Each colour layer of the picked piece has its own swatch, and a button to go back to the game's
  colour for that layer. Colours belong to the look, so they travel in the outfit code, not in the fit.

## Step 6: the game's own settings, and fits that stay

- **Configure it (the game's own menu).** For any item that has settings in the game (a pump's speed, a gag's type,
  a belt's shields, an item built from parts), this opens the real menu, drawn by the game, on the studio's character.
  The studio's panel steps aside while it is open. *Done: back to the studio*, bottom left, or the game's own exit,
  brings it back. What you set travels in the outfit code. The game's own Layering button is in that menu too.
- **Fits stay through a change of pose or body.** What you set is remembered for the pose and body you set it in,
  and carried over to the new one unless that one already has a fit of its own. *Save this fit* still writes the
  file; unsaved work lasts until the page is closed.

## Step 7: mould to the body

- **Mould to the body.** A button on the picked piece. Sliders move or stretch a whole piece evenly, and a belly is
  not even. A moulded piece is redrawn one row at a time: the part across the body is widened to the body's outline
  on that row (belly included), and what hangs outside the body on either side moves out with the edge. Rows the
  belly does not reach are left alone. The sliders still work on top of it.
- It widens sideways only. A short corset stays short, and no bulge is painted on. Needs the belly switched on and
  not set to "behind".
- The list of moulded pieces is saved in `fits/items.json` when you press *Save this fit*.

## In the game (Companion 0.18.0)

- The drawing lives in `web/body-engine.js`. The studio and the Companion both draw with it, so the studio shows what
  the game will show.
- *Copy for the Companion* (Breasts section): your cup, breast sliders, hands and clothes choices, piece choices,
  belly for each pose and mould choices, as one code. Nothing of the outfit.
- In the game: the Companion's Toggles, *Drawn body (outfit studio)*: *Get my studio's settings* (while the studio
  runs on that computer) or paste the code, then switch it on. Everyone in the room with the Companion sees it. For
  the drawn breasts your chest must be the game's biggest size.
- **The farm's look (Companion 0.20.0).** The Companion on the bot's own account holds the farm's look: put the
  studio's settings in there, and the bot hands them to every Companion, phones included. Each player picks their
  own cup and *Show my belly* on top.

## The catalogue

- *Make the catalogue* (Breasts section): every piece in the chosen slot, on her as she is now, twelve to a page,
  saved as PNG files in `studio/catalogue/`. The file name says the slot, the size and the page.
- Set the size, belly and pose first: the catalogue is of how things look on that body.
- The folder is on this computer only. It is not in the repo.

## Steps 42 to 46: where it stands

- **One breast shape, the approved one, dressed or bare.** Nothing may change it for clothes; clothes are grown to fit
  it (`fitOf` in `web/breasts-drawing.js`). Steps 29 to 32 below describe a round "held" shape that was withdrawn.
- **Her breasts hang in front of her hands**, and of what is on her hands and wrists.
- **Between the legs:** the game's pussies, or a cock: the game's picture, or ours drawn (`web/cock-drawing.js`) at any
  length, girth and ball size, soft or hard, in the farm's six kinds, with or without a knot.

## Step 32: filled, not sat on

- A long piece (a top, a dress) is grown over the breasts only; below them it is as the game drew it. No shelf.
- What lies under the breasts and props them (an underbust corset) holds them too.
- One breast shape, dressed or bare, by default. *Bare: they hang free* brings the hanging teardrop back.

## Step 31: the same for the belly, and for every slot

- A piece holds the breasts in the game's shape if it actually lies over them, whatever slot it is in.
- Anything worn across the middle of the belly is grown sideways to cover it, with nothing to press. *Clothes cover
  it* in the Belly section switches that off; *Mould to the body* on a picked piece sets that one piece its own way.
- It widens. It does not lengthen: a short top stays short unless the piece is set to *over*.

## Step 29: the breast fits the clothes

- With anything worn over the chest, the drawn breasts take the game's own breast shape a size up, and the piece
  is the game's own picture grown by the same amount. Nothing about the piece is redrawn. This replaces steps 18
  to 28 below, which bent the piece to a free-hanging breast and never looked like the originals.
- Bare, they hang free in the teardrop shape.
- *Clothes a size up* in the Breasts section switches it off; a picked piece can be left as the game draws it or
  tucked behind.

## Step 22: straps keep their layout

- Every piece keeps the game's own layout on drawn breasts. If its picture measures as straps, they are pared back to
  a strap's width after the stretch. No list: it is worked out from the picture.
- Picked piece, *On drawn breasts*: the usual (straps kept thin), plain stretch, simple drawn straps (the step 20
  recipes, where one exists), leave as the game draws it, tuck behind.

## Step 20: strap pieces redrawn

- Pieces with a recipe in `STRAPS` (in `web/studio.js`) are redrawn on drawn breasts as straps on the breast's outline:
  ring, under, over, across, centre, cross, each with a width. Adding a piece is one line there.
- The picked piece's *On drawn breasts* row can switch it back to a stretch.

## Step 19: every slot, a choice, and the sheet

- Every slot follows the drawn breasts now, not a fixed list. Hair is left alone.
- Picked piece, *On drawn breasts*: stretch over them, leave it as the game draws it, or tuck it behind them.
- Breasts section, *See a whole slot at this size*: every piece in the slot as a sheet of small pictures, to find the
  ones that need a redraw. A big slot takes a minute or two. Click a picture to put the piece on.

## Step 18: clothes on the drawn breasts

- Tops, bras, suits, corsets, breast gear and torso harnesses are stretched from the game's breast onto the drawn one,
  inside its outline. *Clothes follow them* in the Breasts section switches it off.
- It is a stretch of the piece's own picture: patterns and straps grow with the breast.
- Nipple size and position have sliders of their own (step 17).

## Step 10: breasts, flat to R

- **Cup.** Flat, AA, A, B, C and D are the game's own six chest sizes: picking one changes the body, nothing more.
  From DD to R they are drawn over the game's biggest chest (`web/breasts-drawing.js`).
- **Weight.** The bigger, the longer the slope down from the chest, the lower the fullness sits, the wider they
  swing and the lower and further out the nipples ride. The *Weight* slider turns that up or down for any size.
- **Nipples and nipple gear** are moved from where the game draws them onto the drawn breasts, and grow a little.
- Every pose (step 21). On all fours they hang down and rest flat on the ground; hogtied is as standing.
- *Save the breasts* writes `fits/breasts.json`.

## Step 9: over or under

- *Mould to the body* is a choice of three. **Wide**: sideways only, as before. **Over**: wide, and lengthened so
  the piece runs down to the underside of the belly (for a crotch chain the belly would otherwise hang past).
  **Under**: the piece stays on the body and the belly hangs in front of it, hiding what it covers.
- Over stretches what is there, so chain links get a little longer. If a piece already reaches the bottom of the
  belly, over leaves its length alone.

## Step 8: words and signs

- The words on a sign, body writing, face writing and tags now move, stretch and turn with the piece's sliders.
  The game itself only does that for pictures, so this is the studio's own doing: in the live game the words would
  still sit where the game puts them.
- Body writing only shows once it is switched to show text in *Configure it*, and it is drawn under the hands.

## What it is for next

1. The Companion's belly reading the saved fits, so a shape tuned here is the shape worn in the game.
2. Other drawn body parts, and fits for worn items on them.

## Good to know

- **BC R134's map** (Nov 18): a placed object can be turned, sized and coloured (the room's `ObjectSettings`), and a
  tile's object can be a teleport pad or a tether point as well as a sign. The map studio keeps all of it, from the room
  or a pasted string through to the string it gives back, and shows them in the square's details.
- **Reference copies:** `studio/local.json` can say `"ref": "C:/…/farmref"`, the fresh copies of the game and the add-ons
  kept outside OneDrive (Nov 18; OneDrive was keeping the old ones in the cloud, where git couldn't read them). The Echo
  pictures come from there.
- The game copy in `reference/` is the developers' newest work (R133 at the time of writing). The live game is a
  version behind, so with that copy the studio can show an item or a feature that is not live yet. The Echo mod is
  made for the live version: with the newer copy the studio draws the plain way once Echo is loaded (its fast drawing
  scrambled the body there). With `live` it draws exactly as the game does.
- **SCE, the Slime Clothing Extension** (Dec 3): **Load SCE**, by the Echo button, loads it from its own site (where its
  loader gets it) and adds its clothes to their slots and its second slots (`Cloth_SCE` and the rest) to the slot list.
  Its pictures come from its site through the game's `CommonFetch`, so use `live`. It needs the game's mod kit: Echo
  brings one, otherwise the studio hands it the farm's own (`/__modsdk.js`, from `node_modules`). **Only its SCE items**
  makes a catalogue of just its pieces. Nothing of SCE's is kept here or put on GitHub.
- The codes are the outfit's list of items as JSON, packed with LZString to base64. A plain JSON list is accepted too.
- `window.FarmStudio` in the browser console has the pieces (`wear`, `decode`, `encode`, `setBody`, `setPose`).
- Nothing here is sent anywhere. The game's code looks for a server on this same computer, finds none, and carries on.
