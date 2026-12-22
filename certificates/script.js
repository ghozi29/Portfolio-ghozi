const entries = [
    { name: 'Water Pollution Control Officer (PPPA)', status: 'BNSP Certificate', issuer: 'BNSP via PT Cendikia Azza C', year: '2026' },
    { name: 'Air Pollution Control Officer (PPPU)', status: 'BNSP Certificate', issuer: 'BNSP via PT Cendikia Azza C', year: '2026' },
    { name: 'Operation of PLC-Based Electrical and Pneumatic Equipment', status: 'BNSP Certificate', issuer: 'BNSP' },
    { name: 'Programmable Logic Controller (PLC) Training', status: 'Training Certificate', issuer: 'BLK Serang', year: '2025' },
    { name: 'Electrical Safety Training', status: 'Training Certificate', issuer: 'Detech Corporation', year: '2026' },
    { name: 'Engineering Research and Development Internship', status: 'Practical Experience', issuer: 'PT Origin Wiracipta Lestari', year: '2024' },
    { name: 'Independent Study in Artificial Intelligence', status: 'Practical Experience', issuer: 'PT Orbit Ventura Academy', year: '2023' },
    { name: 'Laboratory Assistant', status: 'Practical Experience', issuer: 'Universitas Sultan Ageng Tirtayasa', year: '2023' },
];

const sampleImage = 'sample-certificate.webp';
const certificateImages = new URL('../assets/images/certificates/', document.currentScript.src);
const book = document.querySelector('.certificate-book');
const cover = book.querySelector('.certificate-cover');
const spread = book.querySelector('.certificate-spread');
const leaf = book.querySelector('.certificate-leaf');
const photo = book.querySelector('.certificate-photo');
const turn = book.querySelector('.certificate-page-turn');
const title = leaf.querySelector('.certificate-leaf-title');
const meta = leaf.querySelector('.certificate-leaf-meta');
const provider = leaf.querySelector('.certificate-leaf-provider');
const year = leaf.querySelector('.certificate-leaf-year');
const image = photo.querySelector('img');
const placeholder = photo.querySelector('.certificate-photo-placeholder');
const number = photo.querySelector('.certificate-page-number');
const sampleLabel = photo.querySelector('.certificate-sample-label');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let activeSheet;

function renderPage() {
    const entry = entries[current];
    title.textContent = entry.name;
    meta.textContent = entry.status;
    provider.textContent = entry.issuer;
    year.textContent = entry.year || 'Pending confirmation';
    number.textContent = `${current + 1} / ${entries.length}`;
    const imageUrl = new URL(entry.image || sampleImage, certificateImages).href;
    image.alt = entry.image ? `${entry.name} certificate` : 'Sample certificate template';
    sampleLabel.hidden = Boolean(entry.image);
    placeholder.hidden = true;
    image.hidden = false;
    if (image.src !== imageUrl) image.src = imageUrl;
}

image.addEventListener('error', () => {
    image.hidden = true;
    sampleLabel.hidden = true;
    placeholder.hidden = false;
});

function animatePageTurn(direction, front) {
    const sheet = document.createElement('div');
    sheet.className = 'certificate-turn-sheet';
    sheet.setAttribute('aria-hidden', 'true');
    sheet.dataset.direction = direction > 0 ? 'forward' : 'back';
    const back = (direction > 0 ? leaf : photo).cloneNode(true);

    front.classList.add('certificate-turn-front');
    back.classList.add('certificate-turn-back');
    sheet.append(front, back);
    spread.append(sheet);

    const animation = sheet.animate([
        { transform: 'rotateY(0deg)' },
        { transform: `rotateY(${direction * -88}deg) translateZ(12px)`, offset: .51 },
        { transform: `rotateY(${direction * -180}deg)` },
    ], { duration: 640, easing: 'cubic-bezier(.28,.55,.28,1)' });
    activeSheet = animation;
    function finish() {
        sheet.remove();
        if (activeSheet === animation) activeSheet = undefined;
    }
    animation.finished.then(finish, finish);
}

function turnPage(direction) {
    if (activeSheet) return;

    const animate = !reducedMotion.matches && document.documentElement.dataset.motion !== 'off';
    const previousPage = animate ? (direction > 0 ? photo : leaf).cloneNode(true) : null;
    current = (current + direction + entries.length) % entries.length;
    renderPage();
    if (previousPage) animatePageTurn(direction, previousPage);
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
        activeSheet?.cancel();
        spread.hidden = true;
        cover.hidden = false;
        cover.setAttribute('aria-expanded', 'false');
        cover.focus({ preventScroll: true });
    }
});
