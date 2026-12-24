# Monsoon

[Watch all three cuts](https://nipunbatra.github.io/monsoon-racing/) · [Compare the slide at 8.88 seconds](https://nipunbatra.github.io/monsoon-racing/?cut=3&compare=2&frame=445)

Car 27 slides on a wet kerb, catches the car and defends second place. These are three original 30-second animated films of the same fictional incident. Each web cut runs at 1080p and 50 fps.

| Cut | Cameras | What to watch for |
| --- | ---: | --- |
| 03 · After Dark | 12 | A wheel-mounted shot, a chase under floodlights, and a low orbit through the sparks |
| 02 · The Broadcast | 8 | A continuous trackside pan and a rear-facing view of the approaching car |
| 01 · First Pass | 8 | The original race feed and first overhead replay |

Python generates a Blender scene and the car paths. A Metal renderer adds water, motion blur, reflections and light scattering. The Sound effects are an original mix of engine, crowd and rain recordings. The project was inspired by [this post from @reach_vb](https://x.com/reach_vb/status/2135471966010118655). This repository contains the public player and web encodes. The post's video and audio are excluded.

## Reviewing a frame

Use the arrow keys to step one frame or Shift with an arrow to jump one second. Press C to compare cuts, then drag the divider. The right-hand film supplies the sound and telemetry. Both cuts use the same presentation time, so the first version's edits can show a different camera. The speed trace follows the simulated car through its replay clock. It is not recorded race telemetry.

Use **Copy frame link** to share that exact view. Query parameters are `cut`, optional `compare`, and the one-based `frame` from 1 to 1500.

## Running the player

With Node and npm installed, run these commands from the repository root.

```sh
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:4203/. The preview server accepts HTTP byte ranges for accurate seeking. Production uses the static `docs/` directory on the main branch of GitHub Pages.

## Adding another 30-second cut

1. Save the 50 fps H.264/AAC web version as `docs/media/monsoon-iv.mp4` and a 16:9 cover as `docs/media/iv.jpg`. Move the MP4 index to the front with FFmpeg's `-movflags +faststart`.
2. Export motion data into `src/run4.json` in the same shape as `src/run3.json`. Include a speed in km/h and slip angle in degrees for each of the 1,500 frames. Shot starts and replay start are zero-based.
3. Import the data in `src/films.js` and prepend the new entry. Update the share image and preload in `docs/index.html`.
4. Run the build and preview. Check seeking, comparison, phone layout and share links before committing the source and built assets.

Fonts are self-hosted. See `docs/fonts/` for the font licenses.
