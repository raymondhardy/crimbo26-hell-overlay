# hellgems

A KoLmafia ASH script that mines the small Gem Veins in the Endless Hell Labyrinth on Crimbo Island (Crimbo 2026).

## Usage

```
hellgems              mine every unmined vein you can reach (1 adventure each), keeping 2 adventures
hellgems 20           mine at most 20
hellgems nodiamond    skip the Hell diamond veins
hellgems 0            just count what is left
```

## What it does

- Reads the labyrinth from `crimbo26.php?action=updates`, the same data the map page uses. That gives every open
  room, its element and its point of interest, plus the veins you have already mined.
- Skips veins you have mined and rooms behind guard towers that are not open yet.
- Mines the coloured veins first, taking one of each element in turn (hot, cold, stench, spooky, sleaze), farthest
  from the start room first and working back in. Diamond veins come last, also farthest first.
- Opens each vein (choice 1647) and picks "Mine the Vein (1 Adventure)" only after it has seen that choice.
- Stops when you are down to 2 adventures, are overdrunk, or a vein shows something unexpected.

The room's element decides the gem:

| Element  | Gem           |
|----------|---------------|
| hot      | Hell ruby     |
| cold     | Hell sapphire |
| stench   | Hell emerald  |
| spooky   | Hell hematite |
| sleaze   | Hell amethyst |
| physical | Hell diamond  |

A vein gave 3 to 5 gems in testing.

## License

MIT, see [LICENSE](LICENSE).
