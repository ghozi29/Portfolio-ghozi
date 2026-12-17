export async function readJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not load ${url}: ${response.status}`);
    return response.json();
}

export function renderProjects(container, projects) {
    const fragment = document.createDocumentFragment();

    for (const project of projects) {
        const card = document.createElement('article');
        card.className = 'project-card';
        card.dataset.category = project.category;

        const image = document.createElement('img');
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.src = new URL(`../images/projects/${encodeURIComponent(project.image)}.webp`, import.meta.url);

        const details = document.createElement('div');
        details.className = 'project-details';

        const title = document.createElement('h3');
        title.textContent = project.name;
        const description = document.createElement('p');
        description.textContent = project.desc;
        const links = document.createElement('div');
        links.className = 'project-links';

        for (const [label, url] of [['View', project.links.view], ['Code', project.links.code]]) {
            if (!url || url.trim() === '#') continue;
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = label;
            link.setAttribute('aria-label', `${label}: ${project.name}`);
            links.append(link);
        }

        details.append(title, description, links);
        card.append(image, details);
        fragment.append(card);
    }

    container.replaceChildren(fragment);
}
