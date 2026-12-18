import { readJson, renderProjects } from '../assets/js/project-cards.js?v=17';

const container = document.querySelector('.work .box-container');
const filters = document.querySelector('#filters');

readJson('./projects.json?v=16')
    .then(projects => {
        renderProjects(container, projects);
        applyFilter(filters.querySelector('.is-checked'));
    })
    .catch(() => { container.textContent = 'Daftar proyek belum dapat ditampilkan. Silakan coba lagi nanti.'; });

function applyFilter(button) {
    const category = button.dataset.filter;
    for (const card of container.querySelectorAll('.project-card')) {
        card.hidden = category !== '*' && card.dataset.category !== category;
    }
}

filters.addEventListener('click', event => {
    const button = event.target.closest('button[data-filter]');
    if (!button) return;

    const previous = filters.querySelector('.is-checked');
    previous.classList.remove('is-checked');
    previous.setAttribute('aria-pressed', 'false');
    button.classList.add('is-checked');
    button.setAttribute('aria-pressed', 'true');
    applyFilter(button);
});
