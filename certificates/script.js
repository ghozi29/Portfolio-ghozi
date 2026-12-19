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
