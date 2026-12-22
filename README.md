# Meme camera

Act out a meme in front of your webcam and it lands on you, with a caption, a cartoon and sound.

It knows 18 moves: 6-7, Absolute cinema, Bye bye shh, Thinking monkey, Erm actually, Roll Safe, Dab, T-pose, Leo pointing, Drake no / yes, Khaby Lame, Black cat clapping, Disappointed fan, Floss, Griddy, Gangnam Style, Siuuu and Chill guy.

## Use it

Open `meme-camera.html` in Chrome or Edge, press **Start camera** and allow the camera. That one file holds everything.

- **All moves** shows how to do each one. There you can turn a meme off, or use your own GIF, picture or video for it. Your file is saved in your browser only.
- 6-7 and Absolute cinema are drawn effects. The other 16 show the real meme from GIPHY, in GIPHY's embedded player, so they need internet. Without it you get a cartoon.
- The bar at the bottom left fills up as a move is recognised.
- Each meme takes a photo. Click a photo to save it.
- For whole-body moves, stand back until your arms and waist are in view.

The video is processed on your computer and is never uploaded. The page loads its fonts from Google Fonts and the memes from GIPHY.

## Change it

- `src/memes.js` has every meme: its rule, GIPHY id, caption, colours and sound. Add a new one there, and its cartoon in `src/figures.js`.
- `src/detector.js` is the rule for 6-7.
- `src/features.js` turns the tracking results into a simple description of the person.
- `src/index.html` is the page: camera, drawing, sound and photos.
- `node build-single-file.mjs` rebuilds `meme-camera.html` from `src/`.
- `node test-memes.js` and `node test-detector.js` act out the moves with a simulated person.

To run `src/` directly, serve it from a local web server, for example `npx serve src`.

## Credits

Hand tracking is [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 1.5.0 and its hand, pose and face landmark models, by Google, under the Apache License 2.0 (`src/MEDIAPIPE-LICENSE.txt`).
