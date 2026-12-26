# Sunspool

[Play Sunspool](https://sunspool-glider.silverzebra262144.chatgpt.site) · [Source](https://github.com/zhangyida0816/sunspool) · [Generation prompt](PROVENANCE.md)

Pilot a folded paper glider across a chain of islands. Thread the sun rings, keep a streak and spend stored light to slow the world while your wings keep steering at full speed.

A browser game for the 12 Days of Astra challenge. The flight simulation is dependency-free and runs in the browser or under Node. Run `node check.cjs` for frame-rate, scoring, resource and failure tests.

Development model and generation brief are in [PROVENANCE.md](PROVENANCE.md). Code and original procedural artwork are licensed under MIT.

## Play

Open `dist/index.html` in a modern browser. No installation, network access or build is needed. To publish, serve the contents of `dist` at the site root.

Drag anywhere on the scene or use the arrow keys or WASD. Keep the diamond inside the next ring, aiming for the dotted inner circle for a perfect pass. Hold Space or the Focus button to slow forward motion. Press Escape or P to pause and Enter to resume or retry.

Reach the end of the 24-ring course with at least one of your four lives left. Each miss costs a life and breaks the streak. A hit refills 12% of Focus and earns 100 points. A perfect pass restores 28% and earns 150 points. Consecutive hits multiply the award up to five times. The best score stays in local storage on this device when available.

Select **Watch flight** for an in-engine demonstration of every ring and sea skim. It uses the same flight model and input limits as manual play. Its score never replaces your best. Select × to return to the title.

## How it works

The game projects a procedurally built 3D course onto Canvas 2D. A seeded generator builds faceted islands, conifer silhouettes and striped lighthouses. The glider banks around its longitudinal axis. Wingtip trails retain the position and orientation of previous frames. The aiming diamond is projected at the depth of the next ring, so a collision depends on its center at the crossing plane. Run `node geometry.cjs` to check finite drawing arguments across the course.

## Sea skim

![A banked turn beyond the first sun ring](preview.jpg)

Six blue currents cross the strait. Dive to skim the surface and restore 46% Focus, then climb back into the very next ring to bank 350 extra points. A miss forfeits that bonus. The sky and reflections shift toward dusk as the course progresses.

Use Photo or C to freeze a clean frame and save a JPEG. The game pauses when you take a photo during a run. Sound toggles the locally synthesized gusts and impacts. There is no music, telemetry or backend.

The still above was rendered with the game's own drawing code at 1600 × 900, without the HTML controls. If your browser disables the download link, use its save-image menu on the photo preview.

See [test coverage and results](TESTS.md) for the verification details.
