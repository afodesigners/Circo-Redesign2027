# CIRCO redesign: Home page (draft 1)

## Open in VS Code
1. File > Open Folder > `circo-redesign`
2. Install the "Live Server" extension, right-click `index.html` > Open with Live Server.
   Double-clicking `index.html` also works.

## Files
- `index.html` page structure and copy
- `css/styles.css` brand colours, type and layout
- `js/main.js` filters, search and GSAP motion
- `js/events-data.js` sample events and the API hook
- `js/vendor/` GSAP 3 (ScrollTrigger, SplitText, Flip)

## Bring into Figma
Open the page with `?static` added to the address (animation off, all events shown),
then capture it with an HTML-to-Figma plugin such as html.to.design at 1440 and 390 wide.

## Before launch
- Events are a Dec 5, 2026 snapshot from joincirco.com (posters in `assets/img/events/`, originals in `CIRCO/Event Photos (joincirco)/`). Set `API_URL` in `js/events-data.js` and match `mapEvent()` to the app's API.
- Photos are in `assets/img/` (WebP, from NEW Assets). Each photo is used once on the page.
- Logo and app mockup still load from the live CIRCO site. Replace with original files in `assets/`.
- Helvetica Now (brand font) is not included. Inter Tight stands in.
- "Submit event" and "About" link to the current live pages.
