# small-kol-hellgems

A KoLmafia relay browser overlay for the Endless Hell Labyrinth on Crimbo Island (Crimbo 2026).

## What it adds

- **Colour-coded Accessible Mode.** Every room link in the text version of the labyrinth is coloured by its room's
  element, the same element the map shows as the room's background:

  | Element  | Colour | Gem from its veins |
  |----------|--------|--------------------|
  | hot      | red    | Hell ruby          |
  | cold     | blue   | Hell sapphire      |
  | stench   | green  | Hell emerald       |
  | spooky   | gray   | Hell hematite      |
  | sleaze   | purple | Hell amethyst      |
  | physical | black  | Hell diamond       |

- **Mine farthest diamond Giant Vein** button, also on the **D** key: finds the physical Giant Vein of Gems you have
  not taken from yet that is farthest from the start room, opens it and takes a bunch (choice 1658, 1 adventure).
  If the room does not show a Giant Vein it leaves without taking anything. In testing one vein gave 200 Hell diamonds.

The button and legend sit in the map's toolbar and above the Accessible Mode lists.

## Install

Copy both files from `relay/` into KoLmafia's `relay` folder:

- `relay/crimbo26.ash`: runs when the relay browser loads `crimbo26.php` and adds the overlay to the page. Requests
  with an action (map data, choices, leaving) are left alone, so KoLmafia serves them as usual.
- `relay/hellgems_overlay.js`: the overlay itself.

Then open the Endless Hell Labyrinth in the relay browser.

Note: another script saved as `relay/crimbo26.ash` or `relay/crimbo26.js` would conflict with this one.

## License

MIT, see [LICENSE](LICENSE).
