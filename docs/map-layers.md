# The map's layers

What the world map (`/tools/map`) lets a visitor switch on and off, and how the switches reach what is drawn.

## The list

- `MAP_LAYERS` in `lib/world.ts` is the list of layers in the order the side panel shows them; `DEFAULT_LAYERS` says
  which are on for a new visitor.
- `KINDS` in `lib/valheim/palette.ts` gives a layer its switches underneath (a kind each): a layer with an entry
  there gets a chevron that unfolds them; a layer without one is a single checkbox.
- A layer's label is `pages.map.layers.<layer>`, its tooltip `pages.map.layerHints.<layer>`; a kind's label is
  `pages.map.places.<pin>` for a place or `pages.map.legend.<key>` for a mark or a building. Every key is in
  `lib/i18n/en.json` and in each locale's file.

## The address

The switches live in the page's address, in the shared map package's form (`lib/valheim/switches.ts`,
`MAP_SWITCHES`): a layer that is on is present, and under it each kind that is on, e.g.
`layers[buildings][fulingVillages]`. A layer turned on comes back with all its kinds. `mapHref` builds a link to the
map with one layer narrowed to some kinds; the catalogue's pages use it.

## Pictures seen from above

Places and buildings the Valheim generator renders from the game's models are drawn under the pins as ground
pictures (`components/valheim/useValheimMap.ts`, the `ground` list). Each picture names the layer it belongs to, so
it disappears with that layer.

- **Single places** (boss altars, traders' camps, the start, the Forge of Potential): one picture a place, from
  `public/places/<key>.png` with its size in `lib/valheim/places-ground.json`, laid unturned at the place's pin. It
  follows its pin's group layer and is hidden with its pin's kind. The start and the Forge are always drawn.
- **Camps drawn room by room**: the generator's WebAssembly answers `camp` for each camp place with its rooms, each
  at its own position and yaw; each room's picture is `public/places/rooms/<prefab>.png`, its size in
  `lib/valheim/rooms-ground.json`. `CAMP_LAYER` maps the camp's place key to the layer its rooms are on and, where
  that layer has several switches, the switch under it.
- **Places with a layer of their own**: `PLACE_LAYER` maps a place key to the layer its picture is on. The picture
  ignores its pin's switch; the pin stays on its group's layer.

| Layer                                    | What it draws                                                                 | Switches under it                                                |
| ---------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `buildings` (Buildings)                  | the rooms of the Fuling villages, the Draugr villages and the abandoned farms | `fulingVillages`; `draugrVillages` (villages and farms together) |
| `northVillages` (Deep North villages)    | the rooms of every Deep North village                                         | none                                                             |
| `charredFortresses` (Charred Fortresses) | each Charred Fortress as one picture; its pin stays on Dungeons               | none                                                             |

All three are on for a new visitor. A picture shows once it is wide enough on screen (the map package's
`minPixels`), so most appear only when zoomed in; the tooltips say so.

## Edge cases

- A prefab without a picture in `rooms-ground.json`, or a place without one in `places-ground.json`, is skipped.
- A seed does not fix a single place's turn, so its picture is laid unturned; a camp's rooms carry the yaw the
  generator lays them out with.
