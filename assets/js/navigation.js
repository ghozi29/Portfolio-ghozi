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
let activeLink;
function updateNavigation() {
    frame = undefined;
    scrollTopLink.classList.toggle('active', window.scrollY > 60);
    const current = sectionLinks.findLast(({ section }) => section.getBoundingClientRect().top <= 110);
    if (current && current.link !== activeLink) {
        activeLink?.classList.remove('active');
        activeLink?.removeAttribute('aria-current');
        activeLink = current.link;
        activeLink.classList.add('active');
        activeLink.setAttribute('aria-current', 'location');
    }
}

window.addEventListener('scroll', () => {
    frame ??= requestAnimationFrame(updateNavigation);
}, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();
