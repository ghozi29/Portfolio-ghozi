import { isMotionEnabled } from './interactions.js?v=9';

if (typeof window.particlesJS === 'function') {
    particlesJS('particles-js', {
        particles: {
            number: { value: window.innerWidth <= 850 ? 30 : 52, density: { enable: false } },
            color: { value: '#42206c' },
            shape: { type: 'circle' },
            opacity: { value: 0.6 },
            size: { value: 4, random: true },
            line_linked: { enable: true, distance: 145, color: '#5d377f', opacity: 0.45, width: 1 },
            move: { enable: false, speed: 3.6 },
        },
        interactivity: {
            events: {
                onhover: { enable: window.matchMedia('(any-hover: hover)').matches, mode: 'repulse' },
                onclick: { enable: false },
                resize: true,
            },
            modes: { repulse: { distance: 95 } },
        },
        retina_detect: true,
    });
}

const particleCanvas = window.pJSDom?.at(-1)?.pJS;
const hero = document.querySelector('#home');
const typing = document.querySelector('#hero-typing');
const remainder = document.querySelector('#hero-typing-remainder');
const roles = Array.from(document.querySelectorAll('.hero-role-sizer .hero-role-title'),
    label => label.textContent);

let heroVisible = true;
let role = 0;
let typedLength = roles[0].length;
let deleting = true;
let typingTimer;

function advanceText() {
    const text = roles[role];
    typedLength += deleting ? -1 : 1;
    typing.textContent = text.slice(0, typedLength);
    remainder.textContent = text.slice(typedLength);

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

    if (particleCanvas && particleCanvas.particles.move.enable !== animate) {
        particleCanvas.particles.move.enable = animate;
        if (animate) {
            particleCanvas.fn.vendors.draw();
        } else {
            cancelAnimationFrame(particleCanvas.fn.drawAnimFrame);
        }
    }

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
            remainder.textContent = '';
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
