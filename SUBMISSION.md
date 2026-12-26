# Sunspool

[Play the game](https://sunspool-glider.silverzebra262144.chatgpt.site) · [Source code](https://github.com/zhangyida0816/sunspool) · [Original prompt](https://github.com/zhangyida0816/sunspool/blob/main/PROVENANCE.md)

## Pitch

Fly a folded paper glider through 24 sun rings as an island chain turns from gold to violet. Dive beneath the safe line to skim a blue current, then pull up through the next ring to bank the bonus. Spend stored light to slow the world while your wings still turn at full speed. Can you land all six skims without breaking the streak?

## How it was made

GPT-6.3 Astra built the game in plain JavaScript. A custom 3D renderer projects seeded cliff meshes, folding wings and paired light trails onto Canvas 2D. The aiming diamond lives on the next ring’s depth plane. A substepped flight simulation checks each crossing at the ring itself. Watch flight drives that same simulation to demonstrate a perfect 18,600-point run. The game uses original procedural art and synthesized wind effects, with no external assets or runtime dependencies.

## Controls

Drag or steer with WASD or the arrow keys. Hold Space or Focus to slow time. Use Photo or C for a clean still. Press Escape or P to pause.
