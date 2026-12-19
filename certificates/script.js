const entries = [
    ["Certification", "2026", "Water Pollution Control Officer", "BNSP certification via PT Cendikia Azza C", "Certification in water pollution control responsibilities."],
    ["Certification", "2026", "Air Pollution Control Officer", "BNSP certification via PT Cendikia Azza C", "Certification in air pollution control responsibilities."],
    ["Training", "2026", "Electrical Safety Training", "Detech Corporation", "Training in occupational safety for electrical work."],
    ["Certification", "2024", "PLC-Based Pneumatic System Installation", "BNSP certification", "Competency certification for installing PLC-controlled pneumatic systems."],
    ["Practical experience", "2024", "Engineering Research and Development Internship", "PT Origin Wiracipta Lestari", "Engineering research and development internship work."],
    ["Practical experience", "2023", "Independent Study in Artificial Intelligence", "PT Orbit Ventura Academy", "Independent study in artificial intelligence."],
    ["Practical experience", "2023", "Laboratory Assistant", "Universitas Sultan Ageng Tirtayasa", "Practical experience supporting laboratory instruction."],
    ["Training", "", "PLC-Based Electrical Controls and Pneumatics", "BBPVP Serang", "Training in PLC-based electrical control and pneumatic systems."],
];

const book = document.querySelector('.certificate-book');
const cover = book.querySelector('.certificate-cover');
const spread = book.querySelector('.certificate-spread');
const leaf = book.querySelector('.certificate-leaf');
const turn = book.querySelector('.certificate-page-turn');
const meta = leaf.querySelector('.certificate-leaf-meta');
const title = leaf.querySelector('.certificate-leaf-title');
const provider = leaf.querySelector('.certificate-leaf-provider');
const description = leaf.querySelector('.certificate-leaf-description');
const number = leaf.querySelector('.certificate-page-number');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let flip;

function renderPage(direction) {
    const [type, year, name, issuer, summary] = entries[current];
    meta.textContent = year ? `${type} · ${year}` : type;
    title.textContent = name;
    provider.textContent = issuer;
    description.textContent = summary;
    number.textContent = `Page ${current + 1} of ${entries.length}`;

    flip?.cancel();
    if (!reducedMotion.matches && document.documentElement.dataset.motion !== 'off') {
        flip = leaf.animate([
            { transform: `perspective(920px) translateX(${direction * 16}%) rotateY(${direction * -52}deg)`, opacity: .55 },
            { transform: 'perspective(920px) translateX(0) rotateY(0)', opacity: 1 },
        ], { duration: 460, easing: 'cubic-bezier(.2,.74,.28,1)' });
    }
}

function turnPage(direction) {
    current = (current + direction + entries.length) % entries.length;
    renderPage(direction);
}

cover.addEventListener('click', () => {
    cover.setAttribute('aria-expanded', 'true');
    cover.hidden = true;
    spread.hidden = false;
    renderPage(1);
    turn.focus({ preventScroll: true });
});
turn.addEventListener('click', () => turnPage(1));
turn.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        turnPage(event.key === 'ArrowLeft' ? -1 : 1);
    } else if (event.key === 'Escape') {
        flip?.cancel();
        spread.hidden = true;
        cover.hidden = false;
        cover.setAttribute('aria-expanded', 'false');
        cover.focus({ preventScroll: true });
    }
});
