# Measuring Monsoon

The [scorecard](https://nipunbatra.github.io/monsoon-racing/#scorecard) compares the films in two ways. The left table measures how the images differ from the [reference clip](https://x.com/reach_vb/status/2135471966010118655). The right table checks how well car 27’s wheels and displayed telemetry agree with the animated path. Both tables are diagnostics. A film can match the brightness of the reference yet have completely different lighting, motion or composition.

## Repeat the calculation

Run from the repository root with Python 3.10 or later and NumPy. All numerical inputs are in `scoring/data` and `src/run*.json`. The reference is represented only by measurements from the earlier frame study.

```sh
python3 scoring/score.py
python3 -m unittest discover -s scoring
npm ci
npm run build:race
```

The script regenerates `src/scores.json` and `docs/frame-data.csv`. The CSV has one row per presentation frame. The site shows the nearest whole percent for image comparisons and two decimal places for motion errors. The source JSON retains an additional decimal place.

To resample an individual web film, install FFmpeg and run the following command. The frame analysis reads the 1080p public copy with its original timing. It ignores sound.

```sh
python3 scoring/metrics.py docs/media/monsoon-vi.mp4 scoring/data/image-6.csv
```

The Blender samples come from the local scene files delivered with each cut. If you have one of those scenes, you can regenerate its sample CSV. Blender 5.3.1 was used for these exports.

```sh
blender -b /path/to/Monsoon-VI.blend --python-exit-code 1 -P scoring/pose.py -- scoring/data/motion-6.csv
```

For another cut, choose its next numeric ID and add its telemetry and both CSVs before rebuilding. The tests expect 1,500 frames per cut at 50 fps. Video decoder or colour conversion differences can change values slightly. Keeping the measured CSVs lets readers reproduce the charts separately from the renderer.

## Inspect one shot

Open the [shot breakdown](https://nipunbatra.github.io/monsoon-racing/#shots) and choose a film and image property. The axis for each property spans the same range across all films. Each row shows the mean for one shot. Its link opens the first frame at the shot maximum. The shaded interval spans the 10th through 90th percentiles across all reference frames for that property. This gives a common scale even when the reference uses different camera angles. The whole-film comparison includes change across cuts. The per-shot change omits the first frame in each shot to avoid treating a cut as movement inside that shot. Change statistics for the reference omit the first frame of the film.

## Image measurements

The 1,500 frames of each film are decoded as 8-bit RGB and area-resized to 480 × 270 pixels. The central 464 × 205 crop uses columns 8 through 471 and rows 27 through 231, with zero-based coordinates. This matches the original frame study and reduces edge graphics. Luma Y is 0.2126 R + 0.7152 G + 0.0722 B on these values.

| Measurement | Per-frame operation |
| --- | --- |
| Brightness | Mean Y |
| Contrast | Standard deviation of Y |
| Colour spread | Mean absolute red–green difference plus mean absolute blue–green difference |
| Edge detail | Average of the horizontal and vertical mean absolute Y differences between neighbours |
| Frame change | Mean absolute Y change from the preceding frame, including cuts. Frame 1 has no predecessor and is omitted from this distribution. |
| Highlights | Percentage of pixels with Y above 210 |
| Shadows and whites | Percentages below 16 and at or above 251, respectively. These are extra CSV diagnostics. |

For each signal separately, the 10th, 25th, 50th, 75th and 90th percentiles of the reference set the five boundaries of six bins. We count the fraction of frames in each bin for the reference and each cut. The overlap is the sum of the smaller of the two fractions from each bin, times 100. For example, if 10% of reference frames and 6% of cut frames occupy a bin, it contributes six percentage points. Extreme values fall in the open-ended tail bins.

Matching distributions do not imply matching frames. A night scene can have a low brightness match by design. Frame change includes scene cuts and cannot measure optical flow or velocity. These percentages do not assess physical realism.

## Motion checks

The inputs are the world-space transforms of the chassis and four wheel hubs, sampled at the Blender camera frame rate. Positions are metres and angles are radians. The analysis stops before slow motion at frame 1041 in the first cut and frame 1081 in later cuts. Replay rows leave these fields empty.

| Error | Calculation |
| --- | --- |
| Roll, mm per frame | Project each hub’s displacement onto the wheel’s mean heading over that interval. Compare it with angular travel multiplied by 350 mm. Take the mean absolute disagreement over the four wheels. |
| Speed, km/h | Absolute difference between the telemetry value and planar speed from the chassis path, using central differences with one-sided endpoints |
| Slide, degrees | Absolute difference between signed telemetry and chassis yaw relative to planar velocity |
| Height, mm | Largest absolute difference among the four hub heights from the nominal 350 mm rolling radius on a flat road |

Each table cell is the 95th percentile of the frame errors. A wheel can rotate over half a turn in 20 ms. The roll diagnostic therefore chooses the nearest whole-revolution offset to projected travel. It measures the residual modulo one revolution and cannot detect missed complete turns. Braking or deliberate wheelspin can produce a genuine residual. Ride motion and tyre deflection can change hub height. Nominal hub height does not prove that the tyre mesh touches the road.

The readouts and Blender scene use the same scripted vehicle motion. Agreement tests internal consistency. It does not validate the incident against an instrumented car, tyre loads or measured weather.
