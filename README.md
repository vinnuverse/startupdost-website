# StartupDost website

A hand-crafted, responsive multi-page website built with semantic HTML, custom CSS and lightweight JavaScript. The project intentionally avoids a front-end framework: the pages are static, fast to load and straightforward to maintain.

## Project structure

```text
.
├── index.html
├── about.html
├── services.html
├── work.html
├── contact.html
├── assets/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       └── main.js
├── scripts/
│   └── check-site.mjs
├── package.json
└── WEBSITE-CONTENT-ARCHIVE.md
```

## Technology

- **HTML5** for semantic page structure and accessible navigation.
- **CSS3** for the visual system, layout, responsive breakpoints and motion preferences.
- **Vanilla JavaScript** for the mobile menu and small progressive enhancements.
- **Node.js 20+** for dependency-free project checks and JavaScript syntax validation.
- **Python is not part of the production runtime.** It can be introduced for a real automation or data-processing requirement; it is not needed to serve static pages.

## Development checks

No third-party packages are required.

```bash
npm run check
npm run check:js
npm run check:all
```

## Pages

- `index.html` — Home
- `services.html` — Services
- `work.html` — Illustrative work concepts (clearly labelled as concepts)
- `about.html` — About StartupDost and experience
- `contact.html` — Contact form

## Design system

- Warm off-white background with charcoal, coral, lime and lilac accents.
- DM Sans body text and Space Grotesk headings.
- Responsive layouts, visible keyboard focus and reduced-motion support.
- No custom cursor or pointer replacement.

## Deployment

Static HTML/CSS/JS; compatible with Vercel static deployment. No build step is required. The contact form posts to FormSubmit at hello@startupdost.online.

The prior page copy archive is retained in `WEBSITE-CONTENT-ARCHIVE.md`.
