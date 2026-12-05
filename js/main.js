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

/* ---------- Hero photo ring ----------
   One ring, each photo once. Motion differs from app.joincirco.com: spins in on load,
   then turns one card at a time (tick and hold) instead of drifting; tilts back as Events covers the hero. */
const HERO = ['street-festival','concert-crowd','carnival-night','hockey-action','ski-chairlift','cycling-race','craft-market','band-drummer','disc-golf'];
const STEP = 360 / HERO.length;
const ring = $('.ring'), rig = $('.rig');
const faces = HERO.map((n, i) => {
  const card = document.createElement('div');
  card.className = 'ph';
  card.style.setProperty('--i', i);
  paint(card, CIRCO.IMG(n));
  ring.append(card);
  return card;
});
/* cards turned away from the viewer fade into the background */
const shade = () => {
  const rot = window.gsap ? gsap.getProperty(ring, 'rotationY') : 0;
  faces.forEach((card, i) => card.style.setProperty('--o', ((1 - Math.cos((i * STEP + rot) * Math.PI / 180)) * .42).toFixed(2)));
};
if (window.gsap) gsap.set(rig, { rotationX: -10, rotationZ: 5, scale: .9 });
shade();
const loops = [];
if (animate) {
  gsap.from(rig, { scale: .35, opacity: 0, duration: 1.2, ease: 'power3.out' });
  gsap.from(ring, { rotationY: 220, duration: 1.8, ease: 'power3.out', onUpdate: shade });
  loops.push(gsap.to(ring, { rotationY: `-=${STEP}`, duration: .9, ease: 'power3.inOut', delay: 2.4, repeat: -1, repeatDelay: 1.5, repeatRefresh: true, onUpdate: shade }));
  gsap.to(rig, { rotationX: 24, ease: 'none', scrollTrigger: { trigger: '.events', start: 'top bottom', end: () => `top ${$('.header').offsetHeight}`, scrub: true } });
}
const toggle = $('.motion-toggle');
toggle.hidden = !animate;
toggle.addEventListener('click', () => {
  const pause = !loops[0].paused();
  loops.forEach(t => t.paused(pause));
  toggle.textContent = pause ? 'Play motion' : 'Pause motion';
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
