/* Event data layer.
   Today: sample events. Later: set API_URL to the mobile app's API and
   adjust mapEvent() to match its fields. Nothing else needs to change. */
const CIRCO = {
  API_URL: '',
  /* Absolute URL: a relative url() inside a CSS variable resolves against css/, not the page */
  IMG: name => new URL(`assets/img/${name}.webp`, document.baseURI).href,
};

/* Every photo appears once on the page. Event photos are not reused in the hero or vision sections. */
const SAMPLE = [
  ['Santa Claus Parade','Community','santa-parade',true],['Farmers Market','Market','farmers-market',true],
  ['Cranbrook Bucks Home Game','Sports & Adventure','bucks-game'],['Live Music Night','Music','live-guitarist'],
  ['Holiday Toast Night','Nightlife','holiday-toast'],['Brewery Feast','Food & Drink','brewery-feast'],
  ['Carnival Night','Family','carnival-midway'],['Gallery Night','Arts & Culture','gallery-night'],
].map(([title, category, img, free], i) => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + (i * 3) % 14);
  return { id: img, title, category, date, free: !!free, featured: i % 5 === 0, image: CIRCO.IMG(img) };
});

const mapEvent = raw => ({ ...raw, date: new Date(raw.date) });

async function getEvents() {
  if (!CIRCO.API_URL) return SAMPLE;
  const res = await fetch(CIRCO.API_URL);
  if (!res.ok) throw new Error(`Events request failed: ${res.status}`);
  return (await res.json()).map(mapEvent);
}
