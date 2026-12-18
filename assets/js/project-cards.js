import { enableTilt } from './interactions.js?v=16';

export async function readJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not load ${url}: ${response.status}`);
    return response.json();
}

function enableProjectHover(card, details) {
    let pointerInside = false;

    function closeHoverIfInactive(nextFocus) {
        if (!pointerInside && details.hasAttribute('data-hover-open') && !details.contains(nextFocus)) {
            details.open = false;
            details.removeAttribute('data-hover-open');
        }
    }

    card.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse') return;

        pointerInside = true;
        if (!details.open) {
            details.open = true;
            details.setAttribute('data-hover-open', '');
        }
    });

    card.addEventListener('pointerleave', event => {
        if (event.pointerType !== 'mouse') return;

        pointerInside = false;
        closeHoverIfInactive(document.activeElement);
    });

    details.addEventListener('focusout', event => closeHoverIfInactive(event.relatedTarget));
    details.addEventListener('toggle', () => {
        if (!details.open) details.removeAttribute('data-hover-open');
    });
}

document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;

    for (const details of document.querySelectorAll('.project-details[data-hover-open]')) {
        if (details.contains(document.activeElement)) details.querySelector('summary').focus();
        details.open = false;
        details.removeAttribute('data-hover-open');
    }
});

export function renderProjects(container, projects) {
    const fragment = document.createDocumentFragment();

    for (const project of projects) {
        const card = document.createElement('article');
        card.className = 'project-card';
        card.dataset.category = project.category;

        const preview = document.createElement('div');
        preview.className = 'project-preview';
        const image = document.createElement('img');
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.src = new URL(`../images/projects/${encodeURIComponent(project.image)}.webp`, import.meta.url);

        const details = document.createElement('details');
        details.className = 'project-details';

        const summary = document.createElement('summary');
        const title = document.createElement('h3');
        title.textContent = project.name;
        summary.append(title);

        const content = document.createElement('div');
        content.className = 'project-description';
        const description = document.createElement('p');
        description.textContent = project.desc;
        const links = document.createElement('div');
        links.className = 'project-links';

        for (const [label, url] of [['Lihat proyek', project.links.view], ['Lihat kode', project.links.code]]) {
            if (!url || url.trim() === '#') continue;
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = label;
            link.setAttribute('aria-label', `${label}: ${project.name}`);
            links.append(link);
        }

        content.append(description, links);
        details.append(summary, content);
        preview.append(image);
        card.append(preview, details);
        enableTilt(card, preview, 9);
        enableProjectHover(card, details);
        fragment.append(card);
    }

    container.replaceChildren(fragment);
}
