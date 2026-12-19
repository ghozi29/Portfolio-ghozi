import { enableHoverDisclosure } from './hover-disclosure.js?v=21';

for (const details of document.querySelectorAll('.experience-disclosure')) {
    enableHoverDisclosure(details, details);
    details.querySelector('summary').addEventListener('click', event => {
        if (event.pointerType === 'mouse' && details.hasAttribute('data-hover-open')) {
            event.preventDefault();
            details.removeAttribute('data-hover-open');
        }
    });
}
