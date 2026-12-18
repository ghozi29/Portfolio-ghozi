const menuButton = document.querySelector('#menu');
const navigation = document.querySelector('#main-nav');
const scrollTopLink = document.querySelector('#scroll-top');

function setMenuOpen(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    navigation.classList.toggle('nav-toggle', open);
}

menuButton.addEventListener('click', () => {
    setMenuOpen(menuButton.getAttribute('aria-expanded') === 'false');
});
navigation.addEventListener('click', event => {
    if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuButton.focus();
    }
});

const sectionLinks = [...navigation.querySelectorAll('a[href^="#"]')]
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(({ section }) => section);

let frame;
let activeLink = navigation.querySelector('a[aria-current="location"]');
function updateNavigation() {
    frame = undefined;
    scrollTopLink?.classList.toggle('active', window.scrollY > 60);
    const nearBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const current = nearBottom ? sectionLinks.at(-1)
        : sectionLinks.findLast(({ section }) => section.getBoundingClientRect().top <= 110);
    if (current && current.link !== activeLink) {
        activeLink?.removeAttribute('aria-current');
        activeLink = current.link;
        activeLink.setAttribute('aria-current', 'location');
    }
}

window.addEventListener('scroll', () => {
    frame ??= requestAnimationFrame(updateNavigation);
}, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();
