# Meme camera

A webcam page that spots meme gestures and puts the meme on screen. The first one is **6-7**: hold both hands in view and move them up and down in turn.

## Try it

Download `meme-camera.html`, open it in Chrome or Edge, press **Start camera**, and allow the camera.

The camera video is processed in your browser and is not uploaded. The page loads its fonts from Google Fonts.

## Files

- `src/index.html`: the page, drawing, sound and photos
- `src/detector.js`: recognises the 6-7 move
- `src/` other files: MediaPipe hand tracking
- `build-single-file.mjs`: packs `src/` into `meme-camera.html`
- `test-detector.js`: tests the detector with simulated movements

With Node.js installed:

```
node test-detector.js
node build-single-file.mjs
```

## Third-party code

Hand tracking uses [MediaPipe](https://github.com/google-ai-edge/mediapipe) by Google, under the Apache License 2.0 (see `LICENSE-mediapipe.txt`). It covers `vision_bundle.mjs`, `vision_wasm_internal.js`, `vision_wasm_internal.wasm` and `hand_landmarker.task`, which are also packed inside `meme-camera.html`.
