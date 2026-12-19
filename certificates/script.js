const controls = document.querySelector('.credential-controls');
const status = document.querySelector('.credential-status');
const chapters = document.querySelectorAll('.certificate-register .certificate-chapter');

controls.addEventListener('click', event => {
    const selected = event.target.closest('button[data-filter]');
    if (!selected) return;

    const category = selected.dataset.filter;
    let total = 0;
    for (const chapter of chapters) {
        let shown = 0;
        for (const card of chapter.querySelectorAll('.certificate')) {
            card.hidden = Boolean(category) && card.dataset.category !== category;
            if (!card.hidden) shown++;
        }
        chapter.hidden = shown === 0;
        total += shown;
    }

    for (const button of controls.querySelectorAll('button[data-filter]')) {
        button.setAttribute('aria-pressed', String(button === selected));
    }
    status.textContent = `${total} credentials shown`;
});

controls.hidden = false;

const book = document.querySelector('.certificate-book');
const leaf = book.querySelector('.certificate-leaf');
const leafMeta = leaf.querySelector('.certificate-leaf-meta');
const leafTitle = leaf.querySelector('.certificate-leaf-title');
const leafProvider = leaf.querySelector('.certificate-leaf-provider');
const leafDescription = leaf.querySelector('.certificate-leaf-description');
const pageNumber = book.querySelector('.certificate-page-number');
const bookIcon = book.querySelector('.certificate-book-art i');
const icons = { certification: 'fa-award', training: 'fa-tools', practice: 'fa-clipboard-list' };
const entries = Array.from(document.querySelectorAll('.certificate-register .certificate'), card => ({
    type: card.querySelector('.credential-type').textContent,
    year: card.closest('.certificate-chapter').querySelector('time')?.textContent,
    title: card.querySelector('h2').textContent,
    provider: card.querySelector('p').textContent,
    description: card.dataset.description,
    category: card.dataset.category,
}));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let flip;

function renderPage() {
    const entry = entries[current];
    leafMeta.textContent = [entry.type, entry.year].filter(Boolean).join(' · ');
    leafTitle.textContent = entry.title;
    leafProvider.textContent = entry.provider;
    leafDescription.textContent = entry.description;
    bookIcon.className = `fas ${icons[entry.category]}`;
    pageNumber.textContent = `Page ${current + 1} of ${entries.length}`;
}

function turnPage(direction) {
    current = (current + direction + entries.length) % entries.length;
    renderPage();
    flip?.cancel();
    if (!reducedMotion.matches) {
        flip = leaf.animate([
            { transform: `perspective(850px) rotateY(${direction * -50}deg)`, opacity: .65 },
            { transform: 'perspective(850px) rotateY(0deg)', opacity: 1 },
        ], { duration: 430, easing: 'cubic-bezier(.2,.7,.25,1)' });
    }
}

if (entries.length) {
    renderPage();
    book.hidden = false;
    if (window.location.hash === '#certificate-book') book.scrollIntoView();
    book.addEventListener('click', event => {
        const button = event.target.closest('button[data-turn]');
        if (button) turnPage(Number(button.dataset.turn));
    });
    book.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            turnPage(event.key === 'ArrowLeft' ? -1 : 1);
        }
    });
}
