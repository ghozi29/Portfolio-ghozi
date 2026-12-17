import { readJson, renderProjects } from './project-cards.js';

const skillsContainer = document.querySelector('#skillsContainer');
const projectsContainer = document.querySelector('#work .box-container');
const form = document.querySelector('#contact-form');
const contactStatus = document.querySelector('#contact-status');
const music = document.querySelector('#bg-music');
const musicToggle = document.querySelector('#music-toggle');

const canTilt = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

function enableTilt(element) {
    element.addEventListener('pointermove', event => {
        if (!canTilt.matches || event.pointerType !== 'mouse') return;

        const bounds = element.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        element.style.setProperty('--tilt-x', `${-y * 18}deg`);
        element.style.setProperty('--tilt-y', `${x * 18}deg`);
    });
    element.addEventListener('pointerleave', () => {
        element.style.removeProperty('--tilt-x');
        element.style.removeProperty('--tilt-y');
    });
}

function renderSkills(skills) {
    const fragment = document.createDocumentFragment();
    const lists = new Map();

    for (const { name, icon, category } of skills) {
        if (!lists.has(category)) {
            const group = document.createElement('div');
            group.className = 'skill-group';
            const heading = document.createElement('h3');
            heading.textContent = category;
            const list = document.createElement('ul');
            list.className = 'skill-list';

            group.append(heading, list);
            fragment.append(group);
            lists.set(category, list);
        }

        const item = document.createElement('li');
        const image = document.createElement('img');
        image.width = 40;
        image.height = 40;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.addEventListener('error', () => image.remove(), { once: true });
        image.src = icon;

        const label = document.createElement('span');
        label.textContent = name;
        item.append(image, label);
        lists.get(category).append(item);
    }

    skillsContainer.replaceChildren(fragment);
}

document.querySelectorAll('[data-tilt]').forEach(enableTilt);

readJson('./skills.json')
    .then(renderSkills)
    .catch(() => { document.querySelector('#skills-status').textContent = 'Skills are temporarily unavailable.'; });

readJson('./projects/projects.json')
    .then(projects => {
        renderProjects(projectsContainer, projects.slice(0, 10).filter(project => project.category !== 'android'));
        for (const card of projectsContainer.querySelectorAll('.project-card')) {
            card.setAttribute('data-tilt', '');
            enableTilt(card);
        }
    })
    .catch(() => { projectsContainer.textContent = 'Projects are temporarily unavailable.'; });

let emailLibrary;
function loadEmailLibrary() {
    emailLibrary ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/emailjs-com@3.2.0/dist/email.min.js';
        script.onload = () => {
            window.emailjs.init('PDfU9Y6cr-py0_fzc');
            resolve(window.emailjs);
        };
        script.onerror = () => {
            script.remove();
            emailLibrary = undefined;
            reject(new Error('Could not load EmailJS'));
        };
        document.head.append(script);
    });
    return emailLibrary;
}

form.addEventListener('submit', async event => {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    contactStatus.textContent = 'Sending…';

    try {
        const email = await loadEmailLibrary();
        await email.sendForm('service_haz061a', 'template_zty815a', form);
        form.reset();
        contactStatus.textContent = 'Message sent.';
    } catch {
        contactStatus.textContent = 'Could not send your message. Please try again or contact me via WhatsApp.';
    } finally {
        submitButton.disabled = false;
    }
});

musicToggle.addEventListener('click', async () => {
    if (!music.paused) {
        music.pause();
        return;
    }

    try {
        await music.play();
    } catch {
        musicToggle.textContent = 'Retry background music';
    }
});
music.addEventListener('play', () => { musicToggle.textContent = 'Pause background music'; });
music.addEventListener('pause', () => { musicToggle.textContent = 'Play background music'; });
