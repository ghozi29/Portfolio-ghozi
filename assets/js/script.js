import { readJson, renderProjects } from './project-cards.js?v=16';
import { enableTilt, isMotionEnabled } from './interactions.js?v=16';

const skillsContainer = document.querySelector('#skillsContainer');
const skillFilters = document.querySelector('#skillFilters');
const skillFilterStatus = document.querySelector('#skillFilterStatus');
const projectsContainer = document.querySelector('#work .box-container');
const form = document.querySelector('#contact-form');
const contactStatus = document.querySelector('#contact-status');
const contactVisual = document.querySelector('.contact-visual');
const contactCard = contactVisual.closest('.contact-card');
const music = document.querySelector('#bg-music');
const musicToggle = document.querySelector('#music-toggle');

function initializeAboutGallery(gallery) {
    const stack = gallery.querySelector('.about-photo-stack');
    const photos = [...stack.querySelectorAll('.about-photo')];
    let activeIndex = 0;
    let inView = !('IntersectionObserver' in window);
    let timer;

    function rotatePhotos() {
        const outgoing = photos[activeIndex];
        outgoing.classList.remove('is-active');
        outgoing.classList.add('is-rotating-back');
        outgoing.setAttribute('aria-hidden', 'true');

        activeIndex = (activeIndex + 1) % photos.length;
        const incoming = photos[activeIndex];
        incoming.classList.remove('is-rotating-back');
        incoming.classList.add('is-active');
        incoming.removeAttribute('aria-hidden');
    }

    function syncPhotoRotation() {
        const playing = inView && !document.hidden && isMotionEnabled();
        if (playing && timer === undefined) {
            timer = setInterval(rotatePhotos, 2000);
        } else if (!playing && timer !== undefined) {
            clearInterval(timer);
            timer = undefined;
        }
    }

    stack.addEventListener('animationend', event => {
        if (event.animationName === 'photo-rotate-back') event.target.classList.remove('is-rotating-back');
    });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            inView = entry.intersectionRatio >= 0.15;
            syncPhotoRotation();
        }, { threshold: 0.15 }).observe(stack);
    }
    document.addEventListener('visibilitychange', syncPhotoRotation);
    document.addEventListener('portfolio-motion-change', syncPhotoRotation);
    syncPhotoRotation();
}

initializeAboutGallery(document.querySelector('.about-gallery'));

function renderSkills(skills) {
    const fragment = document.createDocumentFragment();
    const lists = new Map();

    for (const { name, icon, category } of skills) {
        if (!lists.has(category)) {
            const group = document.createElement('div');
            group.className = 'skill-group';
            group.dataset.skillCategory = category;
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
        enableTilt(item, item, 7);
        lists.get(category).append(item);
    }

    skillsContainer.replaceChildren(fragment);
    renderSkillFilters(lists.keys());
}

function renderSkillFilters(categories) {
    const filterItems = [['Semua keterampilan', ''], ...Array.from(categories, category => [category, category])];
    skillFilters.replaceChildren(...filterItems.map(([label, category]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'skill-filter';
        button.dataset.category = category;
        button.textContent = label;
        button.setAttribute('aria-controls', 'skillsContainer');
        button.setAttribute('aria-pressed', String(!category));
        return button;
    }));
    skillFilters.hidden = false;
}

skillFilters.addEventListener('click', event => {
    const selected = event.target.closest('.skill-filter');
    if (!selected) return;
    const category = selected.dataset.category;

    for (const button of skillFilters.querySelectorAll('.skill-filter')) {
        button.setAttribute('aria-pressed', String(button === selected));
    }

    let visibleCount = 0;
    for (const group of skillsContainer.querySelectorAll('.skill-group')) {
        group.hidden = Boolean(category) && group.dataset.skillCategory !== category;
        if (!group.hidden) visibleCount += group.querySelectorAll('.skill-list > li').length;
    }
    skillFilterStatus.textContent = category
        ? `Menampilkan ${visibleCount} keterampilan dalam kategori ${category}.`
        : `Menampilkan semua ${visibleCount} keterampilan.`;
});

document.querySelectorAll('[data-tilt]').forEach(photo => enableTilt(photo, photo.querySelector('img'), 15));

readJson('./skills.json?v=16')
    .then(renderSkills)
    .catch(() => { document.querySelector('#skills-status').textContent = 'Daftar keterampilan belum dapat ditampilkan. Silakan coba lagi nanti.'; });

readJson('./projects/projects.json?v=16')
    .then(projects => renderProjects(projectsContainer, projects.filter(project => project.category !== 'android').slice(0, 6)))
    .catch(() => { projectsContainer.textContent = 'Daftar proyek belum dapat ditampilkan. Silakan coba lagi nanti.'; });

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.target === contactVisual) {
                contactVisual.toggleAttribute('data-visible', entry.isIntersecting);
            } else {
                document.body.classList.toggle('contact-in-view', entry.isIntersecting);
            }
        }
    });
    observer.observe(contactVisual);
    observer.observe(contactCard);
} else {
    contactVisual.setAttribute('data-visible', '');
}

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

form.addEventListener('invalid', event => {
    const field = event.target;
    if (field.validity.valueMissing) {
        field.setCustomValidity('Silakan isi kolom ini.');
    } else if (field.validity.typeMismatch) {
        field.setCustomValidity('Masukkan alamat surel yang valid, misalnya nama@contoh.com.');
    }
}, true);

form.addEventListener('input', event => {
    event.target.setCustomValidity('');
});

form.addEventListener('submit', async event => {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    contactStatus.textContent = 'Mengirim pesan…';

    try {
        const email = await loadEmailLibrary();
        await email.sendForm('service_haz061a', 'template_zty815a', form);
        form.reset();
        contactStatus.textContent = 'Pesan Anda sudah terkirim. Terima kasih!';
    } catch {
        contactStatus.textContent = 'Pesan belum terkirim. Silakan coba lagi atau hubungi saya lewat WhatsApp.';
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
        musicToggle.textContent = 'Coba putar musik lagi';
    }
});
music.addEventListener('play', () => { musicToggle.textContent = 'Jeda musik latar'; });
music.addEventListener('pause', () => { musicToggle.textContent = 'Putar musik latar'; });
