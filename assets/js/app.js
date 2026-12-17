particlesJS('particles-js', {
    particles: {
        number: { value: window.innerWidth <= 850 ? 22 : 45, density: { enable: false } },
        color: { value: '#000000' },
        shape: { type: 'circle' },
        opacity: { value: 0.45 },
        size: { value: 4, random: true },
        line_linked: { enable: true, distance: 150, color: '#000000', opacity: 0.32, width: 1 },
        move: { enable: false },
    },
    interactivity: {
        events: { onhover: { enable: false }, onclick: { enable: false }, resize: true },
    },
    retina_detect: true,
});
