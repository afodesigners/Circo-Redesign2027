/* Event data layer.
   Today: sample events. Later: set API_URL to the mobile app's API and
   adjust mapEvent() to match its fields. Nothing else needs to change. */
const CIRCO = {
  API_URL: '',
  IMG: n => `https://app.joincirco.com/img/hero-${n}.webp`,
};

const SAMPLE = [
  ['Santa Claus Parade','Community','01',true],['CIRCO Meetup','Community','02'],['Live Drums Night','Music','03'],
  ['Girls’ Night Out','Nightlife','04'],['Farmers Market','Market','05'],['Pumpkin Carving','Family','06'],
  ['Cranbrook Bucks Home Game','Sports & Adventure','07'],['Patio Night','Nightlife','08'],['Gallery Night','Arts & Culture','09'],
  ['Pool Night','Nightlife','10'],['Street Festival','Community','11'],['Pizza & Beer Flights','Food & Drink','12'],
  ['Ugly Sweater Night','Food & Drink','13'],['Friday Night Out','Nightlife','14'],['Ski Day','Sports & Adventure','15'],
  ['Darts Night','Nightlife','16'],['Live Concert','Music','17'],['Pumpkin Painting','Arts & Culture','18'],
  ['Hula Hoop Show','Family','19'],['Truck Pull Challenge','Sports & Adventure','21'],['Country Night','Music','24'],
  ['Food Truck Night','Food & Drink','26'],['Craft Market','Market','35'],['Carnival Night','Family','33'],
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
