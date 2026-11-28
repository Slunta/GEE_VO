'use strict';

const chapter = document.querySelector('[data-chapter]');
if (chapter) {
  enableStudyControls(chapter);
  renderEquations(chapter);
}

function renderEquations(chapter) {
  if (!window.katex) return;
  for (const equation of chapter.querySelectorAll('[data-tex]')) {
    try {
      equation.innerHTML = window.katex.renderToString(equation.dataset.tex, {
        displayMode: equation.classList.contains('math-display'),
      });
    } catch {
      // Keep the readable source expression if a formula cannot be rendered.
    }
  }
}

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('ß', 'ss');
}

function enableStudyControls(chapter) {
  const topics = Array.from(chapter.querySelectorAll('.topic'));
  const questions = Array.from(chapter.querySelectorAll('.question'), card => ({
    card,
    details: card.querySelector('details'),
    review: card.querySelector('.review'),
    check: card.querySelector('.review input'),
    text: normalize(card.textContent),
  }));
  const search = chapter.querySelector('#search');
  const remaining = chapter.querySelector('#remaining');
  const random = chapter.querySelector('#random');
  const toggle = chapter.querySelector('#answers-toggle');
  const status = chapter.querySelector('#search-status');
  const progress = chapter.querySelector('#progress');
  const progressLabel = chapter.querySelector('#progress-label');
  const storageKey = 'gee-lernskript:' + chapter.dataset.chapter;
  let lastRandom;
  let printState = [];

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) {
      const reviewed = new Set(saved);
      for (const q of questions) q.check.checked = reviewed.has(q.card.id);
    }
  } catch {
    // A private browser session may prevent access to local storage.
  }

  function updateProgress() {
    const count = questions.filter(q => q.check.checked).length;
    progress.value = count;
    progressLabel.textContent = count + ' von ' + questions.length + ' sicher';
  }

  function visibleQuestions() {
    return questions.filter(q => !q.card.hidden);
  }

  function updateToggle() {
    const visible = visibleQuestions();
    const allOpen = visible.length > 0 && visible.every(q => q.details.open);
    toggle.textContent = allOpen ? 'Antworten schließen' : 'Antworten öffnen';
    toggle.setAttribute('aria-pressed', String(allOpen));
    toggle.disabled = visible.length === 0;
  }

  function filter() {
    const query = normalize(search.value.trim());
    const number = query.match(/^(?:frage\s+)?0*(\d+)$/)?.[1];
    const terms = query.split(/\s+/).filter(Boolean);
    for (const q of questions) {
      const matches = number ? q.card.id === 'frage-' + number : terms.every(term => q.text.includes(term));
      q.card.hidden = !matches || (remaining.checked && q.check.checked);
    }
    for (const topic of topics) topic.hidden = !topic.querySelector('.question:not([hidden])');
    const count = visibleQuestions().length;
    status.textContent = count ? count + ' von ' + questions.length + ' Fragen' : 'Keine passenden Fragen.';
    random.disabled = count === 0;
    updateToggle();
  }

  for (const q of questions) {
    q.review.hidden = false;
    q.details.addEventListener('toggle', updateToggle);
    q.check.addEventListener('change', () => {
      const ids = questions.filter(item => item.check.checked).map(item => item.card.id);
      try {
        localStorage.setItem(storageKey, JSON.stringify(ids));
      } catch {
        // Progress is still available until the page is closed.
      }
      updateProgress();
      if (remaining.checked) {
        filter();
        if (q.card.hidden) remaining.focus({ preventScroll: true });
      }
    });
  }

  search.addEventListener('input', filter);
  remaining.addEventListener('change', filter);
  toggle.addEventListener('click', () => {
    const visible = visibleQuestions();
    const open = !visible.every(q => q.details.open);
    for (const q of visible) q.details.open = open;
    updateToggle();
  });
  random.addEventListener('click', () => {
    const visible = visibleQuestions();
    const candidates = visible.length > 1 ? visible.filter(q => q !== lastRandom) : visible;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    if (!chosen) return;
    lastRandom = chosen;
    chosen.details.open = false;
    chosen.card.querySelector('.q-number').focus({ preventScroll: true });
    chosen.card.scrollIntoView({ block: 'start' });
  });

  for (const link of chapter.querySelectorAll('.topic-menu a')) {
    link.addEventListener('click', () => {
      if (document.getElementById(link.hash.slice(1)).hidden) {
        search.value = '';
        remaining.checked = false;
        filter();
      }
    });
  }

  window.addEventListener('beforeprint', () => {
    if (printState.length) return;
    printState = questions.map(q => q.details.open);
    for (const q of questions) q.details.open = true;
  });
  window.addEventListener('afterprint', () => {
    questions.forEach((q, index) => { q.details.open = printState[index] ?? q.details.open; });
    printState = [];
  });

  chapter.querySelector('.controls').hidden = false;
  chapter.querySelector('.progress-panel').hidden = false;
  updateProgress();
  filter();
}
