# crimbo26-hell-overlay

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

- **One-click settings for libraryaddict's [crimbohell](https://github.com/libraryaddict/crimbo26) script.** Toggle
  which points of interest it visits (the five piles of gems, Gem Veins, Giant Veins of Gems) and pick the element it
  keeps to. Each click saves straight into its `crimbo_26_targetpoi` and `crimbo_26_element` settings, which it uses
  as its defaults. Other targets already in `crimbo_26_targetpoi` are kept and shown as "also: ...". At least one
  target stays on, because an empty setting makes crimbohell go back to all five piles.

- **Run crimbohell** button with a **turns** field: runs `crimbohell turns=N` with the settings above (leave turns
  empty for no limit; a negative number keeps that many adventures). Tap Run twice to start, so one stray tap
  cannot spend your day. Progress shows in the KoLmafia console. The turns field is remembered by your browser, not
  saved as crimbohell's own setting.

The button, legend and settings sit in the map's toolbar and above the Accessible Mode lists.

## Install

```
git checkout raymondhardy/crimbo26-hell-overlay
```

This also installs libraryaddict's crimbohell (`dependencies.txt`), which the settings and Run button drive.

Or copy both files from `relay/` into KoLmafia's `relay` folder by hand (then install crimbohell yourself with
`git checkout libraryaddict/crimbo26 release`):

- `relay/crimbo26.ash`: runs when the relay browser loads `crimbo26.php` and adds the overlay to the page. Requests
  with an action (map data, choices, leaving) are left alone, so KoLmafia serves them as usual. It also saves the
  crimbohell settings for the overlay; those requests never reach KoL.
- `relay/crimbo26_hell_overlay.js`: the overlay itself.

Then open the Endless Hell Labyrinth in the relay browser.

Note: another script saved as `relay/crimbo26.ash` or `relay/crimbo26.js` would conflict with this one.

## License

MIT, see [LICENSE](LICENSE).
