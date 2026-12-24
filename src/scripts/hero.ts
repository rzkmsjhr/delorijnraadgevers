/**
 * Homepage opening: moves the text and the four photos from the centred opening to their
 * places, then makes each photo the large one once and stops. The timing is the
 * designer's (Figma, "Hero scroll showcase").
 *
 * CSS holds both arrangements. This script switches between them and animates every
 * element from its old place to its new one, with transforms and clip-path only.
 * Afterwards a click on a small photo or a swipe over the large one changes the photo.
 */
const PAUSE = 800;
const OPEN = 1200;
const SWAP = 700;
const EASING = 'ease-in-out';

const hero = document.querySelector<HTMLElement>('[data-hero]');
const gallery = hero?.querySelector<HTMLElement>('[data-hero-photos]');
if (hero && gallery) setUp(hero, gallery);

function setUp(hero: HTMLElement, gallery: HTMLElement) {
  const photos = [...gallery.querySelectorAll<HTMLButtonElement>('[data-photo]')];
  const stopButton = gallery.querySelector<HTMLButtonElement>('[data-hero-stop]')!;
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const opening = matchMedia('(min-width: 64rem) and (scripting: enabled) and (prefers-reduced-motion: no-preference)');

  let current = 0;
  let wanted = 0;
  let playing = !lessMotion.matches && photos.length > 1;
  let turn = Promise.resolve();

  if (!opening.matches) hero.dataset.open = '';

  const arrange = (index: number) => {
    photos.forEach((photo, i) => {
      photo.dataset.slot = i === index ? 'big' : String(i < index ? i : i - 1);
      photo.setAttribute('aria-pressed', String(i === index));
    });
    current = index;
  };

  /** Turns wait for each other. Of several quick clicks, only the last one counts. */
  const show = (index: number) => {
    wanted = index;
    turn = turn.then(async () => {
      const opens = !('open' in hero.dataset);
      if (wanted === current && !opens) return;
      await move(opens);
    });
    return turn;
  };

  async function move(opens: boolean) {
    const timing = { duration: opens ? OPEN : SWAP, easing: EASING };
    const texts = opens ? [...hero.querySelectorAll<HTMLElement>('[data-hero-text]')] : [];
    const cta = opens ? hero.querySelector<HTMLElement>('[data-hero-cta]') : null;
    const rect = (element: HTMLElement) => element.getBoundingClientRect();
    const [photosFrom, textsFrom, ctaFrom] = [photos.map(rect), texts.map(rect), cta && rect(cta)];

    // Going to the large size, a photo passes over the others.
    photos.forEach((photo, i) => (photo.style.zIndex = i === wanted ? '1' : ''));
    arrange(wanted);
    hero.dataset.open = '';
    if (lessMotion.matches) return;

    gallery.dataset.moving = '';
    const runs = photos.map((photo, i) => {
      const frame = photo.querySelector<HTMLElement>('[data-frame]')!;
      return frame.animate(crop(photosFrom[i]!, rect(photo), frame), timing);
    });
    texts.forEach((text, i) => runs.push(...crossFade(hero, text, textsFrom[i]!, rect(text), timing)));
    if (cta && ctaFrom) {
      const to = rect(cta);
      runs.push(cta.animate([{ transform: `translate(${ctaFrom.x - to.x}px, ${ctaFrom.y - to.y}px)` }, { transform: 'none' }], timing));
    }
    await Promise.allSettled(runs.map((run) => run.finished));
    delete gallery.dataset.moving;
  }

  const stop = () => {
    playing = false;
    if (stopButton.contains(document.activeElement)) photos[current]?.focus();
    stopButton.hidden = true;
  };

  stopButton.addEventListener('click', stop);
  let swiped = false;
  let startX = 0;
  photos.forEach((photo, i) => {
    photo.disabled = false;
    photo.addEventListener('click', () => {
      if (swiped) return;
      stop();
      show(i);
    });
    photo.addEventListener('dragstart', (event) => event.preventDefault());
    photo.addEventListener('pointerdown', (event) => {
      swiped = false;
      startX = event.clientX;
    });
    photo.addEventListener('pointerup', (event) => {
      const distance = event.clientX - startX;
      if (photo.dataset.slot !== 'big' || Math.abs(distance) < 40) return;
      swiped = true; // The click that follows is part of this swipe.
      stop();
      show((current + (distance < 0 ? 1 : photos.length - 1)) % photos.length);
    });
  });

  /** Nothing moves while the photos are out of sight. */
  let inView = false;
  let seen: (() => void) | undefined;
  new IntersectionObserver(
    ([entry]) => {
      inView = !!entry?.isIntersecting;
      if (inView) seen?.();
    },
    { threshold: 0.5 },
  ).observe(opening.matches ? hero : photos[0]!);
  const visible = () => (inView ? Promise.resolve() : new Promise<void>((resolve) => (seen = resolve)));
  const pause = () => new Promise((resolve) => setTimeout(resolve, PAUSE));

  async function play() {
    await Promise.allSettled(photos.map((photo) => photo.querySelector('img')!.decode()));
    if (!('open' in hero.dataset)) {
      await visible();
      await pause();
      await show(0);
    }
    while (playing && current < photos.length - 1) {
      await visible();
      stopButton.hidden = !playing;
      await pause();
      if (playing && inView) await show(current + 1);
    }
    stop();
  }
  if (playing) play();
}

/** From one crop of a photo to another. The photo covers its frame, so its scale follows from the frame. */
function crop(from: DOMRect, to: DOMRect, frame: HTMLElement): Keyframe[] {
  const style = getComputedStyle(frame);
  const ratio = Number(style.getPropertyValue('--ratio'));
  const radius = parseFloat(style.borderTopLeftRadius);
  const covered = ({ width, height }: DOMRect) => Math.max(width, height * ratio);
  const scale = covered(from) / covered(to);
  const x = from.x + from.width / 2 - (to.x + to.width / 2);
  const y = from.y + from.height / 2 - (to.y + to.height / 2);
  const insetX = (to.width - from.width / scale) / 2;
  const insetY = (to.height - from.height / scale) / 2;
  return [
    { transform: `translate(${x}px, ${y}px) scale(${scale})`, clipPath: `inset(${insetY}px ${insetX}px round ${radius / scale}px)` },
    { transform: 'none', clipPath: `inset(0px 0px round ${radius}px)` },
  ];
}

/** The text breaks into other lines in its new place, so a copy of the old lines fades out on the way there. */
function crossFade(hero: HTMLElement, text: HTMLElement, from: DOMRect, to: DOMRect, timing: KeyframeAnimationOptions) {
  const origin = hero.getBoundingClientRect();
  const copy = document.createElement('div');
  copy.className = text.className;
  copy.textContent = text.textContent;
  copy.setAttribute('aria-hidden', 'true');
  Object.assign(copy.style, {
    position: 'absolute',
    left: `${from.x - origin.x}px`,
    top: `${from.y - origin.y}px`,
    width: `${Math.ceil(from.width)}px`,
    maxWidth: 'none',
    margin: '0',
    textAlign: 'center',
    whiteSpace: 'pre-line',
  });
  hero.append(copy);

  const x = to.x + to.width / 2 - (from.x + from.width / 2);
  const y = to.y - from.y;
  const leaving = copy.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(${x}px, ${y}px)` }], { ...timing, fill: 'forwards' });
  leaving.finished.finally(() => copy.remove());
  return [leaving, text.animate([{ opacity: 0, transform: `translate(3rem, ${-y}px)` }, { opacity: 1, transform: 'none' }], timing)];
}
