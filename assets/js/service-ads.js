import { isMotionEnabled } from './interactions.js?v=20';

const serviceImages = new URL('../images/services/', import.meta.url);
const services = [
    { name: 'Damaged Phone Purchases', description: 'Phones with or without a box, including faulty phones and devices beyond repair.', icon: 'fa-mobile-alt', color: 'teal', image: 'damaged-phone-purchases.webp' },
    { name: 'PCB Schematic Design', description: 'Circuit schematics for prototypes and custom electronics.', icon: 'fa-project-diagram', color: 'indigo', image: 'pcb-schematic-design.webp' },
    { name: 'Control Panel Assembly', description: 'Panel assembly and wiring for electrical and automation projects.', icon: 'fa-server', color: 'amber', image: 'control-panel-assembly.webp' },
    { name: 'Embedded Systems Development', description: 'Microcontroller programming and embedded system development.', icon: 'fa-microchip', color: 'blue', image: 'embedded-systems-development.webp' },
];

function createVisual(service) {
    const visual = document.createElement('div');
    visual.className = 'service-art';
    visual.dataset.color = service.color;
    visual.setAttribute('aria-hidden', 'true');

    const icon = document.createElement('i');
    icon.className = `fas ${service.icon}`;
    visual.append(icon);

    if (service.image) {
        const photo = new Image();
        photo.alt = '';
        photo.addEventListener('load', () => visual.append(photo), { once: true });
        photo.src = new URL(service.image, serviceImages);
    }
    return visual;
}

const gallery = document.querySelector('.service-gallery--contact');
const stage = gallery.querySelector('.service-stage');
const slides = services.map(service => {
    const slide = document.createElement('article');
    slide.className = 'service-slide';
    const copy = document.createElement('div');
    copy.className = 'service-copy';
    const title = document.createElement('h3');
    title.textContent = service.name;
    const description = document.createElement('p');
    description.textContent = service.description;
    copy.append(title, description);
    slide.append(createVisual(service), copy);
    return slide;
});
stage.append(...slides);

const controls = document.createElement('div');
controls.className = 'service-controls';
controls.innerHTML = `
    <button type="button" data-step="-1" aria-label="Previous service"><i class="fas fa-chevron-left" aria-hidden="true"></i></button>
    <span class="service-position" aria-live="off"></span>
    <button type="button" data-step="1" aria-label="Next service"><i class="fas fa-chevron-right" aria-hidden="true"></i></button>
    <button type="button" class="service-play" aria-label="Pause service slideshow"><i class="fas fa-pause" aria-hidden="true"></i></button>
`;
gallery.append(controls);

const position = controls.querySelector('.service-position');
const play = controls.querySelector('.service-play');
let current = 0;
let timer;
let inView = !('IntersectionObserver' in window);
let paused = false;
let interacting = false;

function showSlide(index) {
    current = (index + slides.length) % slides.length;
    for (const [position, slide] of slides.entries()) slide.hidden = position !== current;
    position.textContent = `${current + 1} / ${slides.length}`;
}

function syncPlayback() {
    clearInterval(timer);
    const canAnimate = isMotionEnabled();
    const isPlaying = canAnimate && !paused;
    play.hidden = !canAnimate;
    play.setAttribute('aria-label', isPlaying ? 'Pause service slideshow' : 'Play service slideshow');
    play.querySelector('i').className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
    if (isPlaying && inView && !interacting && !document.hidden) {
        timer = setInterval(() => showSlide(current + 1), 4800);
    }
}

controls.addEventListener('click', event => {
    const step = event.target.closest('[data-step]');
    if (step) {
        stage.setAttribute('aria-live', 'polite');
        showSlide(current + Number(step.dataset.step));
    }
    if (event.target.closest('.service-play')) paused = !paused;
    syncPlayback();
});
for (const name of ['focusin', 'focusout']) {
    gallery.addEventListener(name, event => {
        interacting = name === 'focusin' || gallery.contains(event.relatedTarget);
        if (!interacting) stage.removeAttribute('aria-live');
        syncPlayback();
    });
}
if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        syncPlayback();
    }, { threshold: .25 }).observe(gallery);
}
document.addEventListener('visibilitychange', syncPlayback);
document.addEventListener('portfolio-motion-change', syncPlayback);
showSlide(0);
syncPlayback();

const offers = document.querySelector('.service-offer-list');
for (const service of services) {
    const offer = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = service.name;
    offer.append(createVisual(service), label);
    offers.append(offer);
}
