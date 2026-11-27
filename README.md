# Gobble Dash — A Turkey's Great Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Naonweh22/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Naonweh22/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A turkey escape game for the [turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01) on make.fun.

You are a turkey on Thanksgiving morning. The farmer is behind you, the oven
is hot, and the carving knife is out. Run 1,000 metres from the farmyard,
through the barn, across the kitchen, and into the woods — or become dinner.

## How to play

- **Arrow keys / WASD** — move (jump with Up / W / Space)
- **Down / S** — duck under the knife racks, or hide in a haystack
- **Click / Shift** — dash burst that opens the gap to the farmer
- **M** — mute, **P** — pause

Jump the fences, duck the knife racks, leap the ovens, dodge the falling
carving knives, grab corn for points, and hide in the hay when the farmer
stops to search. The farmer gets faster in every stage — farmyard, barn,
kitchen — and if he closes the gap, you are caught. Three hearts; a knife or
a hot oven costs one.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` with no build step and no network
requests. All art is drawn with canvas code and all sound is synthesised with
WebAudio — no external assets.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).
