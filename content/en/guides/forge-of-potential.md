# Forge of Potential

**What does the Forge of Potential do, and what are the odds?** It raises gear past its last level: a try adds a level {{success}}% of the time and shatters the item {{shatter}}%. It stands on a Mountain, and spare copies can take each break.

## Where is the Forge of Potential?

On a Mountain, one forge to a world, but not in one fixed spot: the world holds several places where it may stand, and the first of them you come near becomes the forge, while the others are gone for good. The nearest of those places stands {{homeForgeM}} m from your home as a rule, {{homeForgeMLow}}–{{homeForgeMHigh}} m on the middle half of seeds, so it is a trip you plan, not one you pass on the way. The [seed map](/tools/map) marks every place it may stand; head for the nearest, and that is where you will find it.

## What can I upgrade there?

Every weapon, piece of armour, shield, cape and tool that has more than one level: the forge takes any item whose recipe asks for an idol, and all of them do but one. The [Helmet of the Protector](/bugs#the-helmet-of-the-protector-never-reaches-the-forge-of-potential) asks for none, so it never reaches the forge. What has a single level stays as it is: trinkets, bombs, the Demister, tankards, the grappling hook.

Raise an item to its last level at its own workbench or forge first, with the usual materials. The Forge of Potential takes an item at any level, but every try there is a roll, even one the workbench would have made for certain.

## What does a try take?

One idol of the item's tier and nothing else: a Battle Idol for a weapon or a tool, a Protection Idol for armour, a shield or a cape. The tier follows the biome the item belongs to, from the Wooden idols of the Meadows to the Bloodgold idols of the Deep North. Idols lie in chests in the places of their biome: the Meadows' abandoned houses, the Black Forest's ruins and the Swamp's huts, the Mountain's caves and cabins, the Plains' huts, the towers of the Mistlands, the Ashlands' fortresses and ruins, and the Deep North's shipwrecks and the halls of the Mörkhalla; [Caves and dungeons](/catalog/dungeons) lists what each place holds.

## What are the odds?

A try raises the item a level {{success}}% of the time and shatters it {{shatter}}%; there is nothing between.

## What do I get back when it breaks?

More than you might fear. Of each material, the game adds up what every level of the item asks for, from its first to its current one, and gives back {{returned}}% of that sum, rounded to the nearest. The item and its idol are lost.

What a level "asks for" is not doubled each time. A recipe names, for each material, an amount to craft and an amount per level; an upgrade costs the amount per level times a step, and the step is the level less one up to level 3, then 4 at level 4, and half a step more for each level after. So the cost doubles from level 3 to level 4 and then grows by only half a step a level. The Iron Sword's table shows each level, its step and its cost, then what comes back.

Figure: breakReturn

So the higher the item stands, the more a break gives back: even the forge's levels, which took only idols, are counted. What is gone for good is the item and every idol it took on the way up. That is what the spare copies below are for.

## Is it luck?

No. The game draws the outcome of your first try of an item at a level from three things: the second your character was made, the item and the level you aim for. The second is the one your computer's clock showed when you made the character, kept in its save. Nothing else enters it: not the name, not your skill, not the world, not the hour of the try. After each try the game moves that item and level on to its next draw and saves it with the character, so reloading the world changes nothing, and another character, made at another second, gets other answers for the same item.

So the first try is known before you press the button, if you know when the character was made. The game will tell you: start it with the launch option `-console`, press F5 in your world and type `stats`; the line Created is the time. The calculator below takes that time and an item, and shows the ladder that character climbs to level {{top}}: every try of every step, in order.

## How many copies and idols will my character need?

Pick the idol and the item, and set the date and the time from the line Created, to the second. The table is that character's ladder, a row a step: a tick is a try that raises a copy a level, a cross one that breaks it, and above the table it says how many copies to make and how many idols to bring. That time is read off your computer's clock, so the ladder holds on the computer you play the character on. Cannot read the time? Leave the field empty: the way is the same, only the number of copies and idols is unknown.

Figure: ladder

## How do I raise an item without breaking it?

With spare copies, climbing a ladder. A try belongs to the level it aims at, not to the copy that makes it: whichever copy of the item tries 4 → 5, it takes that step's next try. So a breaking try is spent on a spare, and the good one is left for the copy that goes on. The spare must stand where the step starts: a copy at level 1 spends only the tries of 1 → 2, and a breaking try at 6 → 7 is spent only by a copy at 6. That is why every copy climbs together.

1. Make a new character for the forge. If you read its creation time with `stats`, the calculator above names how many copies to make and how many idols to bring, and draws the ladder; every character has a ladder of its own, so make a few, look each up, and climb with the cheapest. Without the time the way is the same, you only do not know the count in advance: bring more copies than you think. One item from its last workbench level to {{top}} takes {{forgeIdolsMean}} idols on average, at least {{forgeIdolsLeast}} and at most {{forgeIdolsMost}}, depending on the character.
2. With your main character, make the copies and raise each to its last level the usual way.
3. Fill a chest at your base: the copies, the idols, a set of the recipe's ingredients, and clothes warm enough for the Mountain.
4. With the new character, empty the chest and walk past the station that makes the item, the one at the level its recipe asks for.
5. At the forge, every copy tries the first step once: some break, the rest rise. Every copy that rose tries the next step once, and so on. The last step leaves one item at level {{top}}.

The tries of a step come in the order the ladder shows whichever copy makes them, and the tries of one level never touch another's, so the count holds as long as this one character makes every try. A character deleted and made again is a new character, made at a new second, with a new ladder.

## Why does the new character need the ingredients?

The forge lists only the recipes a character knows, and a fresh character knows none. The game teaches a recipe on its own once two things are true: every ingredient of it, the idol included, has been in the character's hands, and the character has stood by the station that makes it, at the level the recipe needs. Picking the ingredients out of the chest and walking past your own forge or workbench does both; nothing has to be crafted, and no skill counts at the Forge of Potential.

## How do I hand an item to another character?

Through the world, not the character: what a character carries goes wherever that character goes, so the item has to be left in the world for the next one to pick up. Put the item and what goes with it in a chest, quit to the main menu, choose the other character, enter the same world and take them out. An item keeps its level in the chest, and any of your characters can enter any of your worlds.

## Which item should I bring?

The gear of your last biome is the gear worth raising: anything older you will put away before its extra levels pay. A try costs nothing but the idol, so the trip is planned around the idols and the spare copies, one idol for every try.

What a level adds to each item stands in its row, under Each upgrade, on [Weapons](/catalog/weapons), [Staffs](/catalog/staffs) and [Armour](/catalog/armour).
