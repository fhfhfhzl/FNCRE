'use strict';

document.querySelectorAll('.artist-track').forEach(track => {
    const cards = Array.from(track.children);

    cards.forEach(card => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
    });
});


const nav = document.querySelector('.navigation');

function updateMenu() {
    if (!nav) return;

    const rect = nav.getBoundingClientRect();
    const y = rect.top + rect.height / 2;

    const regions = [
        ...document.querySelectorAll('main footer'),
        ...document.querySelectorAll('#fullpage > section')
    ];

    const region = regions.find(section => {
        const r = section.getBoundingClientRect();

        return r.top <= y && r.bottom > y;
    });

    const isDark = region &&
        region.matches('.section1, .section3, .section4, footer');

    nav.classList.toggle('on-dark', !!isDark);
}

window.addEventListener('scroll', updateMenu, {
    passive: true
});

window.addEventListener('resize', updateMenu);
window.addEventListener('load', updateMenu);

updateMenu();


const slides = document.querySelector('.artist-slides');
const prev = document.querySelector('.prev');
const next = document.querySelector('.next');

if (slides && prev && next) {

    prev.addEventListener('click', () => {
        slides.prepend(slides.lastElementChild);
    });

    next.addEventListener('click', () => {
        slides.append(slides.firstElementChild);
    });

}


const explore = document.querySelector('.explore-grid');

if (explore) {

    const originalExplore = Array.from(explore.children);

    for (let i = 0; i < 3; i++) {

        originalExplore.forEach(card => {

            const copy = card.cloneNode(true);

            copy.removeAttribute('id');
            copy.setAttribute('aria-hidden', 'true');
            copy.tabIndex = -1;

            explore.append(copy);

        });

    }

}


document.querySelectorAll('img').forEach(img => {

    const loaded = () => {

        img.style.visibility = 'visible';

        img.closest('.explore-card')
            ?.classList.add('has-image');

    };

    const failed = () => {

        img.style.visibility = 'hidden';

    };

    img.addEventListener('load', loaded);
    img.addEventListener('error', failed);

    if (img.complete) {

        if (img.naturalWidth) {
            loaded();
        } else {
            failed();
        }

    }

});


document.querySelectorAll('a[href="#"]').forEach(a => {

    a.addEventListener('click', event => {
        event.preventDefault();
    });

});


const pages = Array.from(
    document.querySelectorAll('#fullpage > .section')
);

const desktopFullpage = matchMedia(
    '(min-width: 701px) and (min-height: 601px)'
);

let wheelLock = false;
let wheelTimer;


function activePage() {

    return pages.reduce((best, page, index) => {

        const currentTop = Math.abs(
            page.getBoundingClientRect().top
        );

        const bestTop = Math.abs(
            pages[best].getBoundingClientRect().top
        );

        return currentTop < bestTop ? index : best;

    }, 0);

}


function goPage(index) {

    const target = pages[
        Math.max(0, Math.min(pages.length - 1, index))
    ];

    if (!target) return;

    window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY,

        behavior: matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches ? 'instant' : 'smooth',


    });

}


function unlockAfterGesture() {

    clearTimeout(wheelTimer);

    wheelTimer = setTimeout(() => {
        wheelLock = false;
    }, 700);

}


window.addEventListener('wheel', event => {

    if (!desktopFullpage.matches) return;

    if (event.ctrlKey) return;

    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        return;
    }

    if (
        event.target instanceof Element &&
        event.target.closest('select, video[controls]')
    ) {
        return;
    }

    if (!event.deltaY) return;

    event.preventDefault();

    if (wheelLock) {

        return;

    }

    if (Math.abs(event.deltaY) < 4) return;

    wheelLock = true;

    const direction = event.deltaY > 0 ? 1 : -1;

    goPage(activePage() + direction);

    unlockAfterGesture();

}, { passive: false });


window.addEventListener('keydown', event => {

    if (!desktopFullpage.matches) return;

    if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
    }

    if (
        event.target instanceof Element &&
        event.target.closest(
            'input, textarea, select, button, a, video, [contenteditable]'
        )
    ) {
        return;
    }

    const direction = {

        ArrowDown: 1,
        PageDown: 1,
        ArrowUp: -1,
        PageUp: -1

    }[event.key];

    if (!direction || event.repeat) return;

    event.preventDefault();

    if (wheelLock) return;
    wheelLock = true;
    goPage(activePage() + direction);
    unlockAfterGesture();

});