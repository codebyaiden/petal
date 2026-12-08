# Petal

A small interactive visual experiment built with HTML, CSS and JavaScript. No tracking added by Petal, frameworks or build step. The optional music embed loads Spotify after interaction.

The 15.7-second sequence uses a single Canvas 2D timeline and a shared photographic rose master, cut into transparent base and petal layers. The sea uses a photograph with animated reprojection, a color-graded photograph of a handmade Ranger model and water effects. The envelope uses original raster material textures and a two-step opening and a continuous paper extraction animation.

This is a 2.5D composition, not a Blender render or prerendered film. Reduced-motion users and resource failures bypass the cinematic sequence. The letter can be added with an image and optional transcription in `letter.js`. Do not commit private content to a public repository; hidden UI and noindex are not access control.

Photo sources, used under the Unsplash License:
- [Rena M Agst — Red Roses](https://unsplash.com/photos/a-single-red-rose-on-a-black-background-eDbh8OrcBz0), cropped, color graded, segmented and split into animation layers.
- [engin akyurt — Overcast sky above a dark, calm ocean](https://unsplash.com/photos/overcast-sky-above-a-dark-calm-ocean-SED8CLAHX-Y), resized and composited.

All visual resources are hosted locally.

## Reading experience

The letter scene adds three original articulated voxel-cat variations (calico, black and ginger), and a collapsible player that embeds the official C418 Minecraft Volume Alpha and Beta albums after the visitor requests it. The embed uses Spotify’s own track and playback controls. Playback availability depends on Spotify, account and browser; the original stereo is unchanged. No music files are included. The player is unloaded when replaying the intro. Spotify is the only optional third-party request.

The Ranger asset is a cropped, masked and color-graded photograph of a handmade model, [Ranger by Syahmir](https://commons.wikimedia.org/wiki/File:Ranger_(30430302994).jpg), licensed [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). It is not a frame from the movie. No private manuscript has been committed.

## v5

The opening scene is forcibly hidden outside its own state. A short dip to darkness separates the ocean from the physical envelope, avoiding simultaneous water and wax layers. Paper extraction preserves its aspect ratio. The music island is an overlay with a dark loading mask; the official embed may still show previews or require Spotify authentication. Test scripts cover state transitions and player lifecycle using mocked browser APIs; real iOS rendering and streaming still require device validation.
