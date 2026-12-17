particlesJS('particles-js', {
    particles: {
        number: { value: window.innerWidth <= 850 ? 30 : 52, density: { enable: false } },
        color: { value: '#42206c' },
        shape: { type: 'circle' },
        opacity: { value: 0.45 },
        size: { value: 4, random: true },
        line_linked: { enable: true, distance: 145, color: '#5d377f', opacity: 0.35, width: 1 },
        move: { enable: false, speed: 2.7 },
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

const particleCanvas = window.pJSDom.at(-1).pJS;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const typing = document.querySelector('#hero-typing');
const roles = [
    typing.textContent,
    'Android Repair Specialist',
    'Web Development Enthusiast',
    'Machine Learning Enthusiast',
];

let heroVisible = false;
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
    const animate = heroVisible && !document.hidden && !reduceMotion.matches;

    if (particleCanvas.particles.move.enable !== animate) {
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
        if (reduceMotion.matches) {
            role = 0;
            typedLength = roles[0].length;
            deleting = true;
            typing.textContent = roles[0];
        }
    }
}

new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    syncHeroMotion();
}).observe(document.querySelector('#home'));
document.addEventListener('visibilitychange', syncHeroMotion);
reduceMotion.addEventListener('change', syncHeroMotion);
