export function enableHoverDisclosure(card, details) {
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

    for (const details of document.querySelectorAll('details[data-hover-open]')) {
        if (details.contains(document.activeElement)) details.querySelector('summary').focus();
        details.open = false;
        details.removeAttribute('data-hover-open');
    }
});
