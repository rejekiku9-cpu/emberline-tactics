# Emberline Tactics

An original turn-based tactics game for desktop browsers, built for the make.fun bounty *Make the best turn-based tactics game*.

- 3 handcrafted levels with forest, rock and **ember vents** that erupt into fire on a countdown and reshape the battlefield every round.
- Damage **forecast panel** before every attack (damage range, terrain defense, line-of-fire blocks) and a combat log that explains every result.
- Initiative-based turn order with a visible initiative track, distinct vector unit silhouettes (Vanguard, Skirmisher, Pyromancer, Brute, Warbrute), score-driven enemy AI, original WebAudio synth sounds.
- Win by defeating the enemy force on each map; keyboard + mouse controls (Tab cycle, A attack, W wait, M mute, R restart).

No build step, no network: plain ES modules served by any static server (`node serve.ts`), entrypoint `main.ts`.

![badge](badge/rank.svg) ![badge](badge/reward.svg) ![makefun](badge/makefun.svg)
