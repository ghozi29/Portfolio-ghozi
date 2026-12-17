particlesJS('particles-js', {
    particles: {
        number: { value: window.innerWidth <= 850 ? 22 : 45, density: { enable: false } },
        color: { value: '#000000' },
        shape: { type: 'circle' },
        opacity: { value: 0.45 },
        size: { value: 4, random: true },
        line_linked: { enable: true, distance: 150, color: '#000000', opacity: 0.32, width: 1 },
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
let heroVisible = false;

function syncParticles() {
    const shouldMove = heroVisible && !document.hidden && !reduceMotion.matches;
    if (particleCanvas.particles.move.enable === shouldMove) return;

    particleCanvas.particles.move.enable = shouldMove;
    if (shouldMove) {
        particleCanvas.fn.vendors.draw();
    } else {
        cancelAnimationFrame(particleCanvas.fn.drawAnimFrame);
    }
}

new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    syncParticles();
}).observe(document.querySelector('#home'));
document.addEventListener('visibilitychange', syncParticles);
reduceMotion.addEventListener('change', syncParticles);
