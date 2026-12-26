# Verification

Run `node check.cjs` and `node geometry.cjs` from the repository root. No installation required.

- A simulated center-line flight passed 24 rings at 10, 30, 60 and 120 frames per second. All 24 were perfect for 16,500 points. The tests also cover exhaustion of lives, end-state stability, steering limits, Focus depletion, and the successful and missed exits from a sea skim.
- The demonstration pilot completed 24 perfect passes and six sea skims at 14, 30, 60 and 120 simulated frames per second. Score 18,600 in each run.
- The projection test checked finite coordinates in 467,405 drawing calls across 24 positions at 1440 × 900 and 390 × 844. It uses a mock drawing context and does not measure graphics performance.
- Chrome desktop preview testing covered manual steering, loss and restart, pause and resume, a successful current pickup, the sound toggle and photo preview. The final Watch flight run reached Landfall with 18,600 points. The prior personal best was unchanged. The demo counter read 24 FPS midway through that run on the cloud computer.
- A desktop Chrome layout test used 390 × 844 and 740 × 360 viewports. Pointer dragging was exercised in portrait. Physical phones and multi-touch were not tested.
- The published site opened in Chrome with no sign-in prompt. Take Flight led to a perfect first gate, 150 points, gate two, pause and a clean reload.

The flight completion test used the built-in pilot. It is separate from manual play. The cloud browser restricted automated access to image data embedded in the page, so a saved photo on disk was not verified. The full-size photo preview offers a native save-image alternative. The sound control was tested visually, without a listening test.
