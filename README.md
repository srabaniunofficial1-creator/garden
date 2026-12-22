# A little world for Mohit 🌷

An interactive tulip garden that turns from afternoon into night, where fireflies spell “for you bubu”.

## Files

- `index.html`: the page and the entrance screen
- `style.css`: colours, type and layout
- `script.js`: the garden, sky, fireflies and sound

Keep all three in the same folder.

## Run it

Open `index.html` in a recent browser with WebGL. You need an internet connection, because Three.js (r128) and the fonts load from the web. There is nothing to install or build.

To share it as a website, upload the three files to any static host, such as GitHub Pages or Netlify.

## Controls

| Action | Result |
|---|---|
| Move the mouse | Nearby tulips bend and the view shifts slightly |
| Click or tap | A gentle bounce in the flowers |
| Drag | Look a little to the left or right |
| Sound button | Mute or unmute wind and birds |
| `N` key (after entering) | Jump to nightfall, for testing |

## Timeline (approximate, from entering)

| Time | Scene |
|---|---|
| 0–28 s | Golden afternoon |
| 28–73 s | Golden hour, twilight, then night |
| From 70 s | Fireflies appear |
| From 90 s | Fireflies gather into the message |
| About 110 s | Message and the small line are complete |

## Change things

| What | Where |
|---|---|
| Greeting and subtitle | `<h1>` and `<p>` in `index.html` |
| Small line under the message | `<div id="line">` in `index.html` |
| Firefly message | `fillText('for you bubu', …)` in `script.js` |
| Flower colours | `const cols` in `script.js` |
| Start of sunset and its speed | `(age-28)/15` in `script.js` |
| Start of firefly gathering | `gather=age-90` in `script.js` |
| Flower counts | the `plant(...)` calls in `script.js` |

If you change the sunset timing, also update `age-70` (when fireflies appear) and `73-` (where the `N` key jumps to).

## If something goes wrong

- **Slow or choppy:** close other tabs, or lower the flower counts. The page also reduces its resolution by itself when frames are slow.
- **Blank garden or loading message stays:** check the internet connection and that WebGL is turned on.
- **No sound:** sound starts only after “click to enter”. Check the device volume too.

## Test before sending

The code has passed a syntax check but has not been visually tested. Watch it once through on a laptop and on a phone, ideally the kind Mohit uses.
