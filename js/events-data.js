/* Event data layer.
   Today: sample events. Later: set API_URL to the mobile app's API and
   adjust mapEvent() to match its fields. Nothing else needs to change. */
const CIRCO = {
  API_URL: '',
  /* Absolute URL: a relative url() inside a CSS variable resolves against css/, not the page */
  IMG: name => new URL(`assets/img/${name}.webp`, document.baseURI).href,
};

/* Every photo appears once on the page. Event photos are not reused in the hero or vision sections. */
/* Times and venues are placeholders until the app's API is connected. */
const SAMPLE = [
  ['Santa Claus Parade','Community','santa-parade',[17.5,19.5],'Baker Street',true],
  ['Farmers Market','Market','farmers-market',[9,13],'Rotary Park',true],
  ['Cranbrook Bucks Home Game','Sports & Adventure','bucks-game',[19,21.5],'Western Financial Place'],
  ['Live Music Night','Music','live-guitarist',[20,23],'Studio Stage Door'],
  ['Holiday Toast Night','Nightlife','holiday-toast',[18,22],'Fisher Peak Brewing'],
  ['Brewery Feast','Food & Drink','brewery-feast',[17,21],'Heid Out Brewhouse'],
  ['Carnival Night','Family','carnival-midway',[16,22],'Cranbrook Exhibition Grounds'],
  ['Gallery Night','Arts & Culture','gallery-night',[18,20.5],'Cranbrook Arts Gallery'],
].map(([title, category, img, [from, to], venue, free], i) => {
  const at = h => { const d = new Date(); d.setDate(d.getDate() + (i * 3) % 14); d.setHours(h, (h % 1) * 60, 0, 0); return d; };
  return { id: img, title, category, venue, date: at(from), end: at(to), free: !!free, featured: i % 5 === 0, image: CIRCO.IMG(img) };
});

const mapEvent = raw => ({ ...raw, date: new Date(raw.date), end: raw.end ? new Date(raw.end) : null });

async function getEvents() {
  if (!CIRCO.API_URL) return SAMPLE;
  const res = await fetch(CIRCO.API_URL);
  if (!res.ok) throw new Error(`Events request failed: ${res.status}`);
  return (await res.json()).map(mapEvent);
}
