const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ?static renders a still page for Figma capture */
const isStatic = new URLSearchParams(location.search).has('static');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const animate = !isStatic && !reduced && !!window.gsap;
document.documentElement.classList.toggle('static', isStatic);
if (window.gsap) gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

const paint = (el, url) => el.style.setProperty('--img', `url("${url}")`);
$$('[data-img]').forEach(el => paint(el, CIRCO.IMG(el.dataset.img)));

/* ---------- Hero photo cylinder ----------
   Three stacked rings that spin on their own. Hero only: photos may repeat across rings (never twice in one ring).
   Differs from app.joincirco.com: all rings turn the same way at different speeds (they slowly shear past each other),
   scrolling speeds the spin up, and the cylinder tilts back as Events covers the hero. */
const HERO = [
  ['street-festival','Community','Street Festival'], ['concert-crowd','Music','Live Concert'], ['ski-chairlift','Sports & Adventure','Ski Day'],
  ['holiday-toast','Nightlife','Holiday Toast Night'], ['farmers-market','Market','Farmers Market'], ['hula-hoop','Family','Hula Hoop Show'],
  ['hockey-action','Sports & Adventure','Hockey Night'], ['gallery-night','Arts & Culture','Gallery Night'], ['band-drummer','Music','Live Drums Night'],
  ['brewery-feast','Food & Drink','Brewery Feast'], ['santa-parade','Community','Santa Claus Parade'], ['disc-golf','Sports & Adventure','Winter Disc Golf'],
  ['ornament-painting','Arts & Culture','Ornament Painting'], ['carnival-midway','Family','Carnival Night'], ['live-guitarist','Music','Live Music Night'],
  ['craft-market','Market','Craft Market'], ['cycling-race','Sports & Adventure','Bike Race'], ['carnival-night','Sports & Adventure','Truck Pull Challenge'],
  ['bucks-game','Sports & Adventure','Cranbrook Bucks'],
];
const PER = 12, STEP = 360 / PER, SPEED = [6, 9, 4.5]; /* degrees per second for each ring */
const rig = $('.rig'), bands = $$('.band');
const rings = bands.map((band, b) => Array.from({ length: PER }, (_, k) => {
  const [img, cat, title] = HERO[(b * 7 + k) % HERO.length];
  const card = document.createElement('div');
  card.className = 'ph';
  card.style.setProperty('--i', k);
  card.innerHTML = '<span class="ring__tag"><small></small></span>';
  card.querySelector('small').textContent = cat;
  card.firstChild.append(title);
  paint(card, CIRCO.IMG(img));
  band.append(card);
  return card;
}));
const spin = { angle: [0, STEP / 2, STEP], intro: 0, boost: 0, paused: false };
let gap = 0;
const measure = () => { gap = rig.querySelector('.ph').offsetHeight * 1.14; drawRings(); };
function drawRings() {
  bands.forEach((band, b) => {
    const rot = spin.angle[b] + spin.intro;
    band.style.transform = `translateY(${(b - 1) * gap}px) rotateY(${rot}deg)`;
    /* cards turned away from the viewer fade into the background */
    rings[b].forEach((card, k) => card.style.setProperty('--o', ((1 - Math.cos((k * STEP + rot) * Math.PI / 180)) * .45).toFixed(2)));
  });
}
if (window.gsap) gsap.set(rig, { rotationX: 12, rotationZ: -8, scale: .9 });
measure();
addEventListener('resize', measure);
if (animate) {
  gsap.from(rig, { scale: .35, opacity: 0, duration: 1.2, ease: 'power3.out' });
  gsap.fromTo(spin, { intro: -160 }, { intro: 0, duration: 2, ease: 'power3.out' });
  gsap.ticker.add((time, dt) => {
    if (spin.paused) return;
    spin.boost *= .93;
    spin.angle = spin.angle.map((a, b) => a - (SPEED[b] + spin.boost) * dt / 1000);
    drawRings();
  });
  ScrollTrigger.create({ onUpdate: self => { spin.boost = Math.min(60, Math.abs(self.getVelocity()) / 30); } });
  gsap.to(rig, { rotationX: 30, ease: 'none', scrollTrigger: { trigger: '.events', start: 'top bottom', end: () => `top ${$('.header').offsetHeight}`, scrub: true } });
}
const toggle = $('.motion-toggle');
toggle.hidden = !animate;
toggle.addEventListener('click', () => {
  spin.paused = !spin.paused;
  toggle.textContent = spin.paused ? 'Play motion' : 'Pause motion';
});

/* ---------- Event finder ---------- */
const FILTERS = ['All','Featured','Today','This Week','This Weekend','Cranbrook Royals','Free','Music','Nightlife','Food & Drink','Family','Community','Arts & Culture','Sports & Adventure','Market','Garage Sale','Real Estate'];
const PAGE = 8;
const params = new URLSearchParams(location.search);
const state = { filter: FILTERS.includes(params.get('filter')) ? params.get('filter') : 'All', q: params.get('q') || '', limit: isStatic ? 99 : PAGE };
const grid = $('.grid'), chips = $('.chips'), input = $('#q');
const dateFmt = new Intl.DateTimeFormat('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
let events = [], cards = new Map();

function inRange(date, filter) {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const days = Math.floor((date - start) / 864e5);
  if (filter === 'Today') return days === 0;
  if (filter === 'This Week') return days >= 0 && days < 7;
  const toSunday = (7 - start.getDay()) % 7;
  return days >= 0 && days <= toSunday && [5, 6, 0].includes(date.getDay());
}
function matches(e) {
  const f = state.filter;
  const byFilter = f === 'All' || (f === 'Featured' && e.featured) || (f === 'Free' && e.free) ||
    (['Today','This Week','This Weekend'].includes(f) && inRange(e.date, f)) || e.category === f ||
    (f === 'Cranbrook Royals' && e.title.includes(f));
  return byFilter && `${e.title} ${e.category}`.toLowerCase().includes(state.q.trim().toLowerCase());
}
function makeCard(e) {
  const li = document.createElement('li');
  li.className = 'card';
  li.dataset.flipId = e.id;
  li.innerHTML = '<div class="ph card__img"></div><h3></h3><p class="card__meta"><span></span><time></time></p>';
  paint($('.ph', li), e.image);
  if (e.free) { const b = document.createElement('span'); b.className = 'badge'; b.textContent = 'Free'; $('.ph', li).append(b); }
  $('h3', li).textContent = e.title;
  $('.card__meta span', li).textContent = e.category;
  const t = $('time', li); t.dateTime = e.date.toISOString().slice(0, 10); t.textContent = dateFmt.format(e.date);
  return li;
}
function render(withMotion = true) {
  const found = events.filter(matches);
  const shown = found.slice(0, state.limit);
  const flip = animate && withMotion ? Flip.getState(grid.children) : null;
  grid.replaceChildren(...shown.map(e => cards.get(e.id)));
  if (flip) Flip.from(flip, { duration: .45, ease: 'power2.out', onEnter: els => gsap.fromTo(els, { opacity: 0, scale: .94 }, { opacity: 1, scale: 1, duration: .35 }), onComplete: () => ScrollTrigger.refresh() });
  $('.count').textContent = `${found.length} ${found.length === 1 ? 'event' : 'events'}`;
  $('.empty').hidden = found.length > 0;
  $('.more').hidden = found.length <= state.limit;
  $$('button', chips).forEach(b => b.setAttribute('aria-pressed', b.textContent === state.filter));
  const url = new URL(location.href);
  state.filter === 'All' ? url.searchParams.delete('filter') : url.searchParams.set('filter', state.filter);
  state.q ? url.searchParams.set('q', state.q) : url.searchParams.delete('q');
  history.replaceState(null, '', url);
}
FILTERS.forEach(name => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'chip'; b.textContent = name;
  b.addEventListener('click', () => { state.filter = name; state.limit = isStatic ? 99 : PAGE; render(); });
  chips.append(b);
});
input.value = state.q;
input.addEventListener('input', () => { state.q = input.value; render(); });
$('#reset').addEventListener('click', () => { state.filter = 'All'; state.q = input.value = ''; render(); });
$('.more').addEventListener('click', () => { state.limit += PAGE; render(); });

getEvents().then(list => {
  events = list;
  cards = new Map(list.map(e => [e.id, makeCard(e)]));
  $('#data-notice').hidden = !!CIRCO.API_URL;
  render(false);
  if (animate) ScrollTrigger.refresh();
}).catch(() => { $('.count').textContent = 'Events could not load. Refresh the page to try again.'; $('.more').hidden = true; });

/* ---------- Scroll motion ---------- */
if (animate) {
  document.fonts.ready.then(() => {
    gsap.from(new SplitText('.hero__title', { type: 'words' }).words, { yPercent: 60, opacity: 0, duration: .8, stagger: .06, ease: 'power3.out' });
    gsap.from(['.hero__lead', '.hero .actions'], { y: 24, opacity: 0, duration: .6, stagger: .1, delay: .35, ease: 'power3.out' });

    /* Cover stack (after brik.space): a section holds still and recedes while the next one slides over it */
    const head = () => $('.header').offsetHeight;
    [['.hero', '.events'], ['.why', '.vision'], ['.app', '.join']].forEach(([a, b]) => {
      const el = $(a);
      gsap.timeline({ scrollTrigger: {
        trigger: el, endTrigger: b, pin: true, pinSpacing: false, scrub: true, invalidateOnRefresh: true,
        start: () => el.offsetHeight > innerHeight - head() ? 'bottom bottom' : `top ${head()}`,
        end: () => `top ${head()}`,
      } }).to(el, { scale: .94, opacity: .35, borderRadius: 28, ease: 'none' });
    });
    SplitText.create('.why__statement', { type: 'words', autoSplit: true, onSplit: self =>
      gsap.fromTo(self.words, { opacity: .18 }, { opacity: 1, stagger: .1, ease: 'none',
        scrollTrigger: { trigger: '.why__statement', start: 'top 80%', end: 'bottom 45%', scrub: true } }) });
    gsap.utils.toArray('.vision__photos .ph').forEach((el, i) =>
      gsap.fromTo(el, { y: 60 + i * 40 }, { y: -40 - i * 30, ease: 'none', scrollTrigger: { trigger: '.vision', start: 'top bottom', end: 'bottom top', scrub: true } }));
    gsap.fromTo('.phone img', { rotate: -6, y: 60 }, { rotate: 3, y: -30, ease: 'none', scrollTrigger: { trigger: '.app', start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}
