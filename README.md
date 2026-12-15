# Praveen Kumar SP — Portfolio

A dark, editorial portfolio built with plain **HTML, CSS and JavaScript**
(GSAP + ScrollTrigger, Lenis smooth scroll and Three.js, loaded from a CDN).

## Edit the content
All text lives in **`js/data.js`**. Edit, save, refresh. No HTML needed.
Anything marked ✎ in that file is **sample text**: replace it with real details
(numbers, company names, the selected wins, tools, email, phone, LinkedIn) before sharing.

## Fonts
Headlines and big numbers use **Clash Display**, text uses **Satoshi** (both free from Fontshare), and the italic accents use **Instrument Serif** (Google Fonts). They load from the internet; change them in `index.html` (the font links) and `--display` / `--sans` / `--serif` at the top of `css/style.css`.

## The sections, in order
Each section has its own colour theme. Between sections there is a cinematic cut: the next
section opens like a widening film frame while the one behind it sinks back into the dark.

0. **Intro title card (about 4.5s):** a movie-style 3D title. "PRAVEEN" is built as real 3D letters (chrome bevelled sides) from the site font, with his photos flipping inside each letter. The name stays still while the camera pulls back from the centre of a letter in one smooth curve, then a light sweep shines across it. "Skip intro" is in the corner. Code: `js/intro.js`. The photos inside the letters are listed at the top of that file.
- **Navbar:** no background: the links float over the page, and a soft glass pill glides under the link you hover and rests on the section you are reading. It hides the moment you scroll down and comes back the moment you scroll up.
1. **Hero (violet):** giant 3D name (solid violet sides that lean with the mouse, plus a light sheen). The small tagline sits on a tilted 3D plane, and its last two words are in the serif accent. Then his colour-graded cutout (`praveen-hero.png`) with a lime/cyan light running around his outline and a scan line, over an ocean wave of colour particles that fills the screen edge to edge.
   **The method:** keep scrolling and the same particles leave the wave and form a shape for each step: a globe, two linked rings, the first number from `stats`, and a growth chart. Each step has a caption (`story`).
- **The orb:** one holographic marble travels the whole page. Each section has a slot for it: the "Hello" seal on the About photo, the crossing of the two ribbons, the pointer of the Expertise dial, the head of the Experience rail, the "Selected wins" seal, the head of the Process line, and finally the "Let's talk" button. It settles into the slot on screen, follows it while you scroll, and flies on an arc to the next slot. In the film it dives into the screen.
2. **About (warm orange):** the statement rises and brightens word by word, with three small 3D objects between the words (a holographic star, a glass cube, a chrome ring) that turn as you scroll (`{star}`, `{cube}`, `{ring}` in `manifesto`). Beside his centred photo, a "Who I am" profile card shows the text, his details and a link to his company (`about`, `facts`, `company`; *stars* = italic accent; a fact with `since: "2026-02"` keeps "how long" current by itself).
3. **In numbers (lime):** dark stat cards, each with its own animated chart (dots, bars, ring, line) and digits that spin to their value, plus two crossing ribbons of skills (`stats`, `marquee`).
4. **Expertise (violet):** a giant chapter dial. Scrolling turns the dial; each skill's numbered tag comes round to the pointer and its chapter flips in on the right, with a page counter and "Up next" (`expertise`).
5. **Experience (teal):** a straight centre spine with roles alternating left and right. Each card opens out from the spine and its big outlined year fills with colour (`experience`). His current O'DEA role carries a "live photo" that plays three office shots like a short clip (`photos`, `photoCaption` on that role; the shots are `assets/img/team-1/2/3.jpg`).
6. **Selected wins:** a deck of colour cards. Each deal flies up, twists and lands on top of the stack while the ones underneath sink back (`wins`).
7. **Moments, "Beyond the desk" (a short film):** a cinematic 3D gallery. Letterbox bars close in, an opening title card fades, and a HUD shows REC, a running timecode and the scene number. The camera swoops between photos; each photo is colour-graded like film, out-of-focus photos blur (depth of field), a spotlight beam switches on over the photo in focus, and the photos reflect on a wet floor. Captions appear as subtitles (`gallery`; mix photos and text cards).
8. **Process (light):** a gradient line draws itself through four steps, with the orb riding its head and a soft pulse on the step it has just reached (`process`).
9. **Contact and footer (dark finale):** the panel rises with a curved dome that flattens as you scroll. A huge "Got a deal worth chasing? Let's talk." headline, the orb lands in the "Let's talk" button, and big contact rows fill with colour on hover (email has a Copy button). Below, every tool and strength is a physical chip that drops into the footer: drag and throw them with the mouse, or tap to flick them on a phone (`tools`, `strengths`). Then a giant holographic name scrolls past, and the footer bar has a live local clock (`contact`).

## Speed
Photos are served from `assets/img/web/` (compressed WebP copies, about 0.9 MB in all instead of 4 MB).
After replacing a photo in `assets/img`, make its copy again, for example with Pillow:
`python -c "from PIL import Image; im=Image.open('assets/img/NAME.jpg'); im.thumbnail((1400,1400)); im.save('assets/img/web/NAME.webp', quality=82)"`.
The photo pack `js/images.js` only loads when index.html is opened straight from the disk, and the physics
library for the footer chips only loads when the footer comes near. Smooth scrolling on mouse and trackpad
uses Lenis; phones keep their own native scrolling, and the pinned sections are shorter there.

## Change photos
Replace the files in `assets/img/` and keep the same names:
`praveen-hero.png` (hero cutout, colour-graded to the site), `praveen-face.png`, `praveen-road.jpg`, `praveen-lounge.jpg`,
`portrait.jpg`, `beach-walk.webp`, `beach-wide.webp`.

Then run `python tools/embed-images.py` (needs Pillow: `pip install pillow`).
It packs the photos into `js/images.js`, so the 3D intro and gallery still show them when you
double-click `index.html`. Browsers block plain photo files in 3D scenes opened
straight from the disk.

## Run locally
Double-click `index.html`, or run `python -m http.server` in this folder and visit http://localhost:8000.
It needs an internet connection the first time, for the fonts and animation libraries.

## Earlier versions
The previous 3D-world site is saved, untouched, in `saved-sites/3d-world/`.
Open its `index.html` to view it.
The site as it was before the section redesign (old sections and light footer) is in
`saved-sites/before-section-redesign/` (its `index.html`, `css` and `js`): copy those back over the
main files to restore it.

## Put it live
It's a static site: upload the folder to GitHub Pages, Netlify, Vercel or any web host.
You can leave out `saved-sites/` when you upload.
