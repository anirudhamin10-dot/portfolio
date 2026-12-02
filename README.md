# Anirudh Amin portfolio

A static site with no build step.

```
index.html                  main page
style.css, script.js        shared by every page
projects/                   one page per project, opened from the Projects section
assets/                     photos, figures, resume PDF, and bundled fonts
```

## Preview locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Publish

**GitHub Pages:** create a repository, upload everything in this folder, then go to Settings, Pages, and choose the main branch and the root folder.

**Netlify:** drag this whole folder onto https://app.netlify.com/drop.

Keep the folder structure as it is, because the project pages load `../style.css` and `../assets/...`.

## Edit

- Main page text lives in `index.html`. The four projects in the Projects section are the `<a class="tile">` blocks (photo tiles, plus a red stat tile and a light diagram tile). The smaller projects are the `<li class="slide">` items in the More projects slider.
- Each project page in `projects/` is a plain HTML file. Copy one to add a new project, then add a matching block to the Projects section.
- Colors and fonts are the variables at the top of `style.css`: `:root` sets the white blocks and Rosso Corsa red, `.section--alt` the grey blocks, and `.dark` the black blocks (hero, contact, footer, project headers). Headings use Archivo at an expanded width (`--wide`).
- Images are capped so they never display wider than their real pixel size, which keeps them sharp. If you swap in a photo, use one at least 1100 px wide for the project tiles.
- `script.js` also runs the short black loading screen on the main page and the More projects slider (arrows, dots, swipe, autoplay that pauses on hover).
- Scroll animations come from `script.js`, which adds a `reveal` class to content as it loads. Visitors who ask their system for reduced motion get no animations.
- The resume button points to `assets/Anirudh-Amin-Resume.pdf`. Replace that file to update it.
