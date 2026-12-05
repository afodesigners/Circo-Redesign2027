/* Event data layer.
   Today: sample events. Later: set API_URL to the mobile app's API and
   adjust mapEvent() to match its fields. Nothing else needs to change. */
const CIRCO = {
  API_URL: '',
  /* Absolute URL: a relative url() inside a CSS variable resolves against css/, not the page */
  IMG: name => new URL(`assets/img/${name}.webp`, document.baseURI).href,
};

/* Snapshot of real listings from joincirco.com (Dec 5, 2026); posters live in assets/img/events/.
   Times are Cranbrook wall-clock times, shown as written. An end time earlier than the start runs past midnight. */
const SAMPLE = [
  ['Santa Claus Parade','Community','santa-claus-parade','2026-12-05','18:30','20:00','Downtown Cranbrook'],
  ['Christmas Movie Night','Arts & Culture','christmas-movie-night','2026-12-05','18:00','21:00','Cranbrook Community Theatre'],
  ['Paint & Sip','Arts & Culture','paint-and-sip','2026-12-06','15:00','17:00','Fort Steele Heritage Town'],
  ['Alien to the Ignorant','Music','alien-to-the-ignorant','2026-12-09','19:00','22:00','The York'],
  ['Ktunaxa Artisan Market','Market','ktunaxa-artisan-market','2026-12-11','10:00','16:00','Ktunaxa Nation Building'],
  ['Brittany Lyseng','Arts & Culture','brittany-lyseng','2026-12-12','19:00','22:00','The York'],
  ['George Canyon & Aaron Pritchett','Music','george-canyon-aaron-pritchett','2026-12-18','20:00','22:00','Key City Theatre'],
  ['Once Upon a New Year Family Party','Family','new-year-family-party','2026-12-31','17:00','21:00','Colombo Hall'],
  ["Rockin' NYE with Side Hustle",'Nightlife','rockin-nye-side-hustle','2026-12-31','20:00','01:00','Cranbrook Curling Centre'],
  ['Finding Neverland','Arts & Culture','finding-neverland','2027-01-15','19:00','22:00','Key City Theatre'],
].map(([title, category, img, day, from, to, venue]) => {
  const date = new Date(`${day}T${from}`), end = new Date(`${day}T${to}`);
  if (end < date) end.setDate(end.getDate() + 1);
  return { id: img, title, category, venue, date, end, free: false, featured: false, image: CIRCO.IMG(`events/${img}`) };
});

const mapEvent = raw => ({ ...raw, date: new Date(raw.date), end: raw.end ? new Date(raw.end) : null });

async function getEvents() {
  if (!CIRCO.API_URL) return SAMPLE;
  const res = await fetch(CIRCO.API_URL);
  if (!res.ok) throw new Error(`Events request failed: ${res.status}`);
  return (await res.json()).map(mapEvent);
}
