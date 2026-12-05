/* ---------- "The app" section: feature steps ----------
   Hovering, focusing or clicking a feature highlights it, moves a red frame over the matching app UI in the screenshot
   and swaps the floating cards (GSAP). anime.js draws the SVG details in the cards; Motion handles hover/press.
   Desktop with motion only. Mobile, reduced motion and ?static get the plain stacked layout. */
const section = document.querySelector('.app');
const features = [...section.querySelectorAll('.feature')];
const pops = [...section.querySelectorAll('.pop')];
const popsFor = i => pops.filter(p => +p.dataset.step === i);
const focus = section.querySelector('.shot__focus');
const shot = section.querySelector('.shot');
const fill = section.querySelector('.steps__fill');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isStatic = new URLSearchParams(location.search).has('static');

/* Focus frame per step, in % of the cropped screenshot (image px: x-470 / 490, y / 444), plus a small phone pose */
const STEPS = [
  { left: 33, top: 16.5, width: 32.5, height: 13.5, rotation: -2 },   /* "What's happening Cranbrook" header */
  { left: 38.6, top: 29.3, width: 14.6, height: 5.8, rotation: 1.5 },  /* Food & Drink chip */
  { left: 42, top: 80.5, width: 8.8, height: 8.6, rotation: -1 },     /* Map tab */
  { left: 3.8, top: 23.6, width: 28.6, height: 28, rotation: 2 },      /* saved Santa Claus Parade card */
];
const frame = i => { const { left, top, width, height } = STEPS[i]; return { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }; };

let fx = null; /* anime.js step effects, once loaded */
let current = -1;
function setStep(i) {
  if (i === current) return;
  current = i;
  features.forEach((f, k) => k === i ? f.setAttribute('aria-current', 'step') : f.removeAttribute('aria-current'));
  fx?.(i);
}

if (window.gsap && !reduced && !isStatic) {
  /* No scroll motion here: the section only takes part in the brik cover stack (main.js). Steps follow the feature list. */
  gsap.matchMedia().add('(min-width: 901px) and (min-height: 620px)', () => {
    section.classList.add('is-live');
    gsap.set(focus, frame(0));
    gsap.set(shot, { rotation: STEPS[0].rotation });
    gsap.set(pops, { autoAlpha: 0, y: 24 });
    gsap.set(popsFor(0), { autoAlpha: 1, y: 0 });
    gsap.set(fill, { scaleY: 1 / STEPS.length });
    setStep(0);

    const go = i => {
      if (i === current) return;
      const prev = current;
      setStep(i);
      gsap.to(popsFor(prev), { autoAlpha: 0, y: -24, duration: .25, ease: 'power2.in', overwrite: true });
      gsap.fromTo(popsFor(i), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .4, delay: .15, stagger: .08, ease: 'power3.out', overwrite: true });
      gsap.to(focus, { ...frame(i), duration: .55, ease: 'power3.inOut', overwrite: true });
      gsap.to(shot, { rotation: STEPS[i].rotation, duration: .55, ease: 'power3.inOut', overwrite: true });
      gsap.to(fill, { scaleY: (i + 1) / STEPS.length, duration: .55, ease: 'power3.inOut', overwrite: true });
    };
    features.forEach((f, i) => { f.onclick = f.onmouseenter = f.onfocus = () => go(i); });
    return () => {
      section.classList.remove('is-live');
      features.forEach(f => { f.onclick = f.onmouseenter = f.onfocus = null; f.removeAttribute('aria-current'); });
      gsap.set([focus, shot, fill, ...pops], { clearProps: 'all' });
      current = -1;
    };
  });

  /* Decorative layers load separately so a CDN hiccup never breaks the scroll walkthrough */
  import('https://cdn.jsdelivr.net/npm/animejs@4.2.2/+esm').then(anime => {
    const $ = s => section.querySelector(s);
    const draw = (sel, opts) => anime.animate(anime.svg.createDrawable(sel), { draw: ['0 0', '0 1'], ease: 'inOutQuad', ...opts });
    fx = i => {
      if (!section.classList.contains('is-live')) return;
      if (i === 0) anime.animate(section.querySelectorAll('.pop__chips span'), { scale: [.7, 1], opacity: [0, 1], delay: anime.stagger(70, { start: 250 }), duration: 400, ease: 'outBack' });
      if (i === 1) draw(section.querySelectorAll('[data-step="1"] .pop__icon path'), { duration: 900, delay: 300 });
      if (i === 2) {
        draw($('.pop__route'), { duration: 900, delay: 300 });
        anime.animate($('.pop__pin'), { scale: [0, 1], translateY: [-10, 0], delay: 1050, duration: 500, ease: 'outBack' });
      }
      if (i === 3) {
        draw($('.pop__heart path'), { duration: 700, delay: 300 });
        anime.animate($('.pop__heart'), { fillOpacity: [0, 1], delay: 950, duration: 300 });
      }
    };
    if (current > -1) fx(current);
  }).catch(() => {});

  import('https://cdn.jsdelivr.net/npm/motion@12.23.24/+esm').then(({ animate, hover, press }) => {
    const spring = { type: 'spring', stiffness: 420, damping: 30 };
    hover(features, el => { if (section.classList.contains('is-live')) animate(el, { x: 6 }, spring); return () => animate(el, { x: 0 }, spring); });
    press('.app__cta', el => { animate(el, { scale: .96 }, { duration: .12 }); return () => animate(el, { scale: 1 }, spring); });
  }).catch(() => {});
}
