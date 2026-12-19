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
let activeSheet;

function renderPage() {
    const [type, year, name, issuer, summary] = entries[current];
    meta.textContent = year ? `${type} · ${year}` : type;
    title.textContent = name;
    provider.textContent = issuer;
    description.textContent = summary;
    number.textContent = `Page ${current + 1} of ${entries.length}`;
}

function animateOutgoingPage(direction) {
    if (reducedMotion.matches || document.documentElement.dataset.motion === 'off') return;

    const sheet = document.createElement('div');
    sheet.className = 'certificate-turn-sheet';
    sheet.setAttribute('aria-hidden', 'true');
    sheet.style.transformOrigin = direction > 0 ? 'left center' : 'right center';

    const front = leaf.cloneNode(true);
    front.removeAttribute('aria-live');
    front.classList.add('certificate-turn-front');
    const back = document.createElement('div');
    back.className = 'certificate-turn-back';
    sheet.append(front, back);
    spread.append(sheet);

    const animation = sheet.animate([
        { transform: 'rotateY(0deg) translateZ(1px)' },
        { transform: `rotateY(${direction * -100}deg) translateZ(12px)`, offset: .62 },
        { transform: `rotateY(${direction * -175}deg)`, opacity: 0 },
    ], { duration: 610, easing: 'cubic-bezier(.27,.28,.28,1)' });

    activeSheet = { sheet, animation };
    function removeSheet() {
        sheet.remove();
        if (activeSheet?.sheet === sheet) activeSheet = undefined;
    }
    animation.finished.then(removeSheet, removeSheet);
}

function turnPage(direction) {
    if (activeSheet) return;

    animateOutgoingPage(direction);
    current = (current + direction + entries.length) % entries.length;
    renderPage();
}

cover.addEventListener('click', () => {
    cover.setAttribute('aria-expanded', 'true');
    cover.hidden = true;
    spread.hidden = false;
    renderPage();
    turn.focus({ preventScroll: true });
});
turn.addEventListener('click', () => turnPage(1));
turn.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        turnPage(event.key === 'ArrowLeft' ? -1 : 1);
    } else if (event.key === 'Escape') {
        activeSheet?.animation.cancel();
        spread.hidden = true;
        cover.hidden = false;
        cover.setAttribute('aria-expanded', 'false');
        cover.focus({ preventScroll: true });
    }
});
