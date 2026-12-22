# Meme camera

Move both hands up and down in turn, like you are weighing two things, and the 6-7 meme lands on your hands.

## Use it

Open `meme-camera.html` in Chrome or Edge, press **Start camera** and allow the camera. That one file holds everything.

- After four steady swings, a big 6 and 7 stick to your hands, with sound, until you stop.
- Each time, it takes a photo. Click a photo to save it.
- **Use my own meme** shows your own picture, GIF or video when you do the move.

The video is processed on your computer and is never uploaded. The page loads its fonts from Google Fonts, and works without them.

## Change it

- `src/detector.js` decides what counts as the move. The numbers at the top set how big, fast and steady it must be.
- `src/index.html` is the page: camera, drawing, sound and photos.
- `node build-single-file.mjs` rebuilds `meme-camera.html` from `src/`.
- `node test-detector.js` checks the detector with simulated movements.

To run `src/` directly, serve it from a local web server, for example `npx serve src`.

## Credits

Hand tracking is [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 1.5.0 and its hand landmark model, by Google, under the Apache License 2.0 (`src/MEDIAPIPE-LICENSE.txt`).
