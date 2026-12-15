# Nam Tran, AI Engineer & Architect

Personal site of **Nam Tran (Tran Bac Nam)**: a scroll-driven, multi-layer 2.5D story in six scenes
(cover, about, experience, projects, skills, contact) over 4K photographic plates.

Live: https://namdevv.github.io

## Stack
Static site, no build step: `index.html`, `styles.css`, `app.js`, `js/data.js`, `assets/`.
Deployed with GitHub Pages.

```
index.html          structure and copy (projects, skills, contact live here)
styles.css          design tokens (:root), layout per scene, dialogs, mobile
app.js              scroll engine: every layer is a pure function of scroll progress p (0..1)
js/data.js          work history used by the Experience scene and its detail dialog
assets/layers/      4K WebP layers: sN-scene (background), sN-mid / sN-near (foreground),
                    w-* (props that hide each scene change)
tools/              helpers used to prepare layers (magenta key, silhouette, grading)
```

## Edit content
- Roles: `js/data.js`. Projects, skills, contact: `index.html`.
- Layer placement per image: `data-s` (scale), `data-tx` / `data-ty` (offset as a fraction of the
  frame) on the `<img>`, and `data-mpan` on a `.scene` to pan toward the subject on portrait phones.

## Local preview
```bash
python3 -m http.server 8124
# http://localhost:8124
```
QA hooks: `?p=0.41` jumps to a scroll position, `?screenshot=1` makes rendering deterministic,
`?reducedMotion=1` previews the reduced-motion version.
