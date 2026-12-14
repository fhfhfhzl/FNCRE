'use strict';

const tabs = Array.from(document.querySelectorAll('.audition-tabs [role="tab"]'));
const prevPage = document.querySelector('#audition-prev');
const nextPage = document.querySelector('#audition-next');
const pageCount = document.querySelector('#audition-page-count');
const compactGrid = matchMedia('(max-width: 900px)');
let cardsPerPage = compactGrid.matches ? 2 : 4;
let activePanel = null;
let currentPage = 0;

function renderPage() {
    if (!activePanel) return;
    const cards = [...activePanel.querySelectorAll('.audition-card')];
    const totalPages = Math.max(1, Math.ceil(cards.length / cardsPerPage));
    currentPage = Math.max(0, Math.min(currentPage, totalPages - 1));
    const start = currentPage * cardsPerPage;
    cards.forEach((card, index) => {
        card.hidden = index < start || index >= start + cardsPerPage;
    });
    pageCount.textContent = (currentPage + 1) + '/' + totalPages;
    prevPage.setAttribute('aria-disabled', String(currentPage === 0));
    nextPage.setAttribute('aria-disabled', String(currentPage === totalPages - 1));
    prevPage.setAttribute('aria-controls', activePanel.id);
    nextPage.setAttribute('aria-controls', activePanel.id);
}

function changePage(step) {
    if (!activePanel) return;
    const totalPages = Math.max(1, Math.ceil(activePanel.querySelectorAll('.audition-card').length / cardsPerPage));
    const target = currentPage + step;
    if (target < 0 || target >= totalPages) return;
    currentPage = target;
    renderPage();
}

prevPage.addEventListener('click', () => changePage(-1));
nextPage.addEventListener('click', () => changePage(1));

// 작은 화면도 긴 그리드 대신 한 줄에 맞춰 표시합니다.
compactGrid.addEventListener('change', event => {
    const firstVisible = currentPage * cardsPerPage;
    cardsPerPage = event.matches ? 2 : 4;
    currentPage = Math.floor(firstVisible / cardsPerPage);
    renderPage();
});

function selectTab(tab, focus = false) {
    const selectedPanel = document.getElementById(tab.getAttribute('aria-controls'));
    if (selectedPanel !== activePanel) {
        activePanel = selectedPanel;
        currentPage = 0;
    }
    tabs.forEach(button => {
        const selected = button === tab;
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;

        const panel = document.getElementById(button.getAttribute('aria-controls'));
        panel.hidden = !selected;
    });

    renderPage();
    if (focus) tab.focus();
}

tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
        let target;
        switch (event.key) {
            case 'ArrowLeft':
                target = (index - 1 + tabs.length) % tabs.length;
                break;
            case 'ArrowRight':
                target = (index + 1) % tabs.length;
                break;
            case 'Home':
                target = 0;
                break;
            case 'End':
                target = tabs.length - 1;
                break;
            default:
                return;
        }
        event.preventDefault();
        selectTab(tabs[target], true);
    });
});

if (tabs.length) selectTab(tabs.find(tab => tab.getAttribute('aria-selected') === 'true') || tabs[0]);


// 중앙 포스터 팝업
const dialog = document.querySelector('#poster-dialog');
const posterTitle = document.querySelector('#poster-title');
const posterStatus = document.querySelector('#poster-status');
const posterImage = document.querySelector('#poster-image');
const posterViewport = dialog.querySelector('.poster-image-scroll');
const posterClose = document.querySelector('#poster-close');
const posterZoom = document.querySelector('#poster-zoom');
const posterLoading = document.querySelector('#poster-loading');
const posterError = document.querySelector('#poster-error');
let lastPoster = null;
let backdropPressed = false;

function setZoom(zoomed) {
    dialog.classList.toggle('is-zoomed', zoomed);
    posterZoom.setAttribute('aria-pressed', String(zoomed));
    posterZoom.textContent = zoomed ? '맞춤 보기' : '원본 확대';
    posterViewport.scrollTop = 0;
    posterViewport.scrollLeft = 0;
}

function openPoster(button) {
    lastPoster = button;
    posterTitle.textContent = button.dataset.title;
    posterStatus.textContent = button.dataset.status;
    posterImage.alt = button.dataset.title;
    posterImage.hidden = true;
    posterLoading.hidden = false;
    posterError.hidden = true;
    posterZoom.disabled = true;
    setZoom(false);

    dialog.showModal();
    document.body.classList.add('poster-open');
    posterClose.focus();

    posterImage.src = button.dataset.poster;
}

posterImage.addEventListener('load', () => {
    if (!dialog.open) return;
    posterLoading.hidden = true;
    posterImage.hidden = false;
    posterZoom.disabled = false;
});

posterImage.addEventListener('error', () => {
    if (!dialog.open) return;
    posterLoading.hidden = true;
    posterImage.hidden = true;
    posterError.hidden = false;
});

document.querySelectorAll('.poster-button').forEach(button => {
    button.addEventListener('click', () => openPoster(button));
});

posterClose.addEventListener('click', () => dialog.close());
posterZoom.addEventListener('click', () => {
    setZoom(posterZoom.getAttribute('aria-pressed') !== 'true');
});

function isOutsideDialog(event) {
    const rect = dialog.getBoundingClientRect();
    return event.target === dialog && (
        event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom
    );
}

dialog.addEventListener('pointerdown', event => {
    backdropPressed = isOutsideDialog(event);
});
dialog.addEventListener('click', event => {
    if (backdropPressed && isOutsideDialog(event)) dialog.close();
    backdropPressed = false;
});

// ESC는 네이티브 dialog가 처리하며 닫힌 뒤 원래 포스터로 초점을 돌려줍니다.
dialog.addEventListener('close', () => {
    document.body.classList.remove('poster-open');
    posterImage.removeAttribute('src');
    posterImage.hidden = true;
    backdropPressed = false;
    setZoom(false);
    if (lastPoster) lastPoster.focus();
});
