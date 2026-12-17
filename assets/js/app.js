import { isMotionEnabled } from './interactions.js?v=7';

import { createCircuitBackdrop } from './circuit-backdrop.js';

const hero = document.querySelector('#home');
const runBackdrop = createCircuitBackdrop(hero.querySelector('.hero-circuit'));
const typing = document.querySelector('#hero-typing');
const roles = [
    typing.textContent,
    'Android Repair Specialist',
    'Web Development Enthusiast',
    'Machine Learning Enthusiast',
];

let heroVisible = true;
let role = 0;
let typedLength = roles[0].length;
let deleting = true;
let typingTimer;

function advanceText() {
    const text = roles[role];
    typedLength += deleting ? -1 : 1;
    typing.textContent = text.slice(0, typedLength);

    let delay = deleting ? 30 : 55;
    if (typedLength === 0) {
        role = (role + 1) % roles.length;
        deleting = false;
        delay = 190;
    } else if (typedLength === text.length) {
        deleting = true;
        delay = 1700;
    }
    typingTimer = setTimeout(advanceText, delay);
}

function syncHeroMotion() {
    const animate = heroVisible && !document.hidden && isMotionEnabled();

    runBackdrop(animate);
    typing.classList.toggle('is-typing', animate);
    if (animate) {
        typingTimer ??= setTimeout(advanceText, 1700);
    } else {
        clearTimeout(typingTimer);
        typingTimer = undefined;
        if (!isMotionEnabled()) {
            role = 0;
            typedLength = roles[0].length;
            deleting = true;
            typing.textContent = roles[0];
        }
    }
}

function updateHeroVisibility() {
    const bounds = hero.getBoundingClientRect();
    heroVisible = bounds.top < window.innerHeight && bounds.bottom > 0;
    syncHeroMotion();
}

if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
        syncHeroMotion();
    }).observe(hero);
}

window.addEventListener('pageshow', updateHeroVisibility);
document.addEventListener('visibilitychange', updateHeroVisibility);
document.addEventListener('portfolio-motion-change', syncHeroMotion);
updateHeroVisibility();
