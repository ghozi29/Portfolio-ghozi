const motionKey = 'portfolio-motion';
const toggle = document.querySelector('#motion-toggle');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let motionOverride;

try {
    const saved = localStorage.getItem(motionKey);
    if (saved === 'on' || saved === 'off') motionOverride = saved === 'on';
} catch {
    // The page control still works when browser storage is unavailable.
}

export function isMotionEnabled() {
    return motionOverride ?? !motionPreference.matches;
}

function applyMotionPreference() {
    const motionEnabled = isMotionEnabled();
    document.documentElement.dataset.motion = motionEnabled ? 'on' : 'off';
    toggle?.setAttribute('aria-label', motionEnabled ? 'Pause animations' : 'Resume animations');
    document.dispatchEvent(new Event('portfolio-motion-change'));
}

applyMotionPreference();
motionPreference.addEventListener('change', applyMotionPreference);
if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
        motionOverride = !isMotionEnabled();
        try {
            localStorage.setItem(motionKey, motionOverride ? 'on' : 'off');
        } catch {
            // Keep the choice for this page when storage is unavailable.
        }
        applyMotionPreference();
    });
}

export function enableTilt(element, surface = element, degrees = 10) {
    surface.dataset.tiltSurface = '';
    element.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse' && isMotionEnabled()) surface.dataset.tiltActive = '';
    });
    element.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || !isMotionEnabled()) return;

        const bounds = element.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width)) - 0.5;
        const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height)) - 0.5;

        surface.dataset.tiltActive = '';
        surface.style.setProperty('--tilt-x', `${-y * degrees * 2}deg`);
        surface.style.setProperty('--tilt-y', `${x * degrees * 2}deg`);
    }, { passive: true });
    element.addEventListener('pointerleave', () => {
        delete surface.dataset.tiltActive;
        surface.style.removeProperty('--tilt-x');
        surface.style.removeProperty('--tilt-y');
    });
}

const stars = document.createElement('div');
stars.className = 'cursor-stars';
stars.setAttribute('aria-hidden', 'true');
document.body.append(stars);

const starColors = ['#bd7dff', '#ffc83d', '#24c6f4', '#ff81c2'];
let lastStarTime = -Infinity;
let colorIndex = 0;

document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !isMotionEnabled() ||
        event.timeStamp - lastStarTime < 30 || stars.childElementCount >= 18) return;

    lastStarTime = event.timeStamp;
    const star = document.createElement('span');
    star.textContent = '✦';
    star.style.left = `${event.clientX}px`;
    star.style.top = `${event.clientY}px`;
    star.style.color = starColors[colorIndex++ % starColors.length];
    const drift = (Math.random() - 0.5) * 26;
    stars.append(star);

    star.animate([
        { transform: 'translate(-50%, -50%) scale(0.75)', opacity: 1 },
        { transform: `translate(calc(-50% + ${drift}px), 22px) rotate(65deg) scale(0.2)`, opacity: 0 },
    ], { duration: 460, easing: 'ease-out' }).addEventListener('finish', () => star.remove(), { once: true });
}, { passive: true });

document.querySelectorAll('.experience-card, .education .box-container .box')
    .forEach(card => enableTilt(card, card, 4));

document.addEventListener('portfolio-motion-change', () => {
    if (!isMotionEnabled()) {
        stars.replaceChildren();
        for (const surface of document.querySelectorAll('[data-tilt-active]')) {
            delete surface.dataset.tiltActive;
            surface.style.removeProperty('--tilt-x');
            surface.style.removeProperty('--tilt-y');
        }
    }
});
