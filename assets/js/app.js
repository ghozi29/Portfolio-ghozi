import { isMotionEnabled } from './interactions.js?v=20';

const hero = document.querySelector('#home');
const circuit = document.querySelector('.hero-circuit');
const context = circuit.getContext('2d');
const typing = document.querySelector('#hero-typing');
const roles = ['industrial automation', 'Internet of Things technology', 'machine learning', 'electronics'];

const routes = [
    [[0, 15], [13, 15], [17, 23], [30, 23], [34, 30]],
    [[0, 22], [12, 22], [17, 32], [25, 32]],
    [[0, 79], [14, 79], [19, 70], [32, 70], [37, 61], [44, 61]],
    [[2, 92], [15, 92], [21, 81], [37, 81], [41, 74], [50, 74]],
    [[37, 12], [47, 12], [52, 21], [67, 21], [71, 29]],
    [[64, 8], [77, 8], [82, 17], [92, 17], [97, 26], [100, 26]],
    [[77, 32], [86, 32], [90, 24], [100, 24]],
    [[69, 78], [77, 78], [82, 68], [92, 68], [96, 60], [100, 60]],
    [[60, 93], [76, 93], [81, 84], [91, 84], [96, 75], [100, 75]],
    [[86, 96], [92, 96], [97, 87], [100, 87]],
];

let tracks = [];
let circuitFrame;

function sizeCircuit() {
    if (!context) return;
    const { width, height } = circuit.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    circuit.width = Math.round(width * scale);
    circuit.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);

    tracks = routes.map(route => {
        const points = route.map(([x, y]) => [x * width / 100, y * height / 100]);
        const path = new Path2D();
        path.moveTo(...points[0]);
        let length = 0;
        for (let index = 1; index < points.length; index++) {
            const [x, y] = points[index];
            const [previousX, previousY] = points[index - 1];
            length += Math.hypot(x - previousX, y - previousY);
            path.lineTo(x, y);
        }
        return { path, length, end: points.at(-1) };
    });
    syncHeroMotion();
}

function drawCircuit(time, animate) {
    if (!context) return;
    context.clearRect(0, 0, circuit.width, circuit.height);
    context.lineJoin = 'round';
    context.lineCap = 'round';

    tracks.forEach(({ path, length, end }, index) => {
        context.setLineDash([]);
        context.lineWidth = 1.3;
        context.strokeStyle = 'rgba(189, 167, 251, .38)';
        context.stroke(path);
        context.beginPath();
        context.arc(...end, 3.1, 0, Math.PI * 2);
        context.stroke();

        if (!animate || length < 4) return;
        const offset = (time * .052 + 48 * index) % (length + 80);
        context.lineWidth = 2.5;
        context.strokeStyle = index % 3 === 0 ? '#f7c773' : '#b8bcff';
        context.setLineDash([21, length + 80]);
        context.shadowColor = context.strokeStyle;
        context.shadowBlur = 8;
        context.lineDashOffset = -offset;
        context.stroke(path);
        context.shadowBlur = 0;
    });

    if (animate) circuitFrame = requestAnimationFrame(next => drawCircuit(next, true));
}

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

    cancelAnimationFrame(circuitFrame);
    drawCircuit(performance.now(), animate);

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

new ResizeObserver(sizeCircuit).observe(circuit);
