'use strict';

const chapterMenu = document.querySelector('.nav-chapters');
if (chapterMenu) {
  document.addEventListener('click', event => {
    if (chapterMenu.open && !chapterMenu.contains(event.target)) chapterMenu.open = false;
  });
  chapterMenu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !chapterMenu.open) return;
    chapterMenu.open = false;
    chapterMenu.querySelector('summary').focus();
  });
}

const chapter = document.querySelector('[data-chapter]');
if (chapter) {
  enableStudyControls(chapter);
  renderEquations(chapter);
}

const dashboard = document.querySelector('[data-progress-dashboard]');
if (dashboard) enableProgressDashboard(dashboard);

const exam = document.querySelector('[data-exam]');
if (exam) enableExam(exam);

function progressKey(slug) {
  return 'gee-lernskript:' + slug;
}

function readReviewed(slug) {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey(slug)) || '[]');
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    // Storage can be disabled, or an old value can be unreadable.
    return new Set();
  }
}

function enableProgressDashboard(dashboard) {
  const rows = Array.from(dashboard.querySelectorAll('[data-progress-chapter]'), row => ({
    slug: row.dataset.progressChapter,
    bar: row.querySelector('progress'),
    count: row.querySelector('[data-count]'),
  }));
  const overview = dashboard.querySelector('.progress-overview');
  const bar = overview.querySelector('progress');
  const total = rows.reduce((sum, row) => sum + row.bar.max, 0);
  const totalCount = overview.querySelector('[data-total-count]');
  const percent = overview.querySelector('[data-percent]');
  const unmarked = overview.querySelector('[data-unmarked]');
  const formatPercent = new Intl.NumberFormat('de-AT', { style: 'percent', maximumFractionDigits: 1 });

  function refresh() {
    let reviewed = 0;
    for (const row of rows) {
      const saved = readReviewed(row.slug);
      let count = 0;
      for (let number = 1; number <= row.bar.max; number++) {
        if (saved.has('frage-' + number)) count++;
      }
      row.bar.value = count;
      row.count.textContent = count + ' von ' + row.bar.max + ' sicher';
      reviewed += count;
    }
    bar.value = reviewed;
    totalCount.textContent = reviewed + ' von ' + total + ' Fragen sicher';
    percent.textContent = formatPercent.format(reviewed / total);
    const remaining = total - reviewed;
    unmarked.textContent = remaining === 1 ? '1 Frage ohne Markierung' : remaining + ' Fragen ohne Markierung';
  }

  refresh();
  overview.hidden = false;
  dashboard.querySelector('.progress-chapters').hidden = false;
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', event => {
    if (event.key === null || rows.some(row => event.key === progressKey(row.slug))) refresh();
  });
}

function enableExam(exam) {
  const pool = JSON.parse(exam.querySelector('#exam-pool').textContent);
  const toolbar = exam.querySelector('.exam-toolbar');
  const draw = exam.querySelector('#exam-draw');
  const status = exam.querySelector('#exam-status');
  const results = exam.querySelector('#exam-questions');
  const template = exam.querySelector('#exam-card');
  const sessionKey = 'gee-lernskript:exam';
  toolbar.hidden = false;
  if (pool.length < 2) {
    draw.disabled = true;
    status.textContent = 'Für die Simulation werden mindestens zwei Kapitel benötigt.';
    return;
  }

  function show(round) {
    const cards = round.map(({ chapter, question }) => {
      const card = template.content.firstElementChild.cloneNode(true);
      card.querySelector('.exam-chapter').textContent = 'Kapitel ' + chapter.number + ' · ' + chapter.title;
      card.querySelector('h2').textContent = question.prompts[0];
      const subquestions = card.querySelector('.exam-subquestions');
      for (const prompt of question.prompts.slice(1)) {
        const item = document.createElement('li');
        item.textContent = prompt;
        subquestions.append(item);
      }
      subquestions.hidden = !subquestions.childElementCount;
      const link = card.querySelector('.exam-answer');
      link.href = '../' + chapter.slug + '/index.html#antwort-' + question.n;
      link.textContent = 'Antwort zu Frage ' + question.n + ' ansehen';
      link.setAttribute('aria-label', 'Antwort zu Frage ' + question.n + ' aus Kapitel ' + chapter.number + ' ansehen');
      return card;
    });
    results.textContent = '';
    results.append(...cards);
    draw.textContent = 'Neue Fragen ziehen';
    status.textContent = 'Kapitel ' + round[0].chapter.number + ' und ' + round[1].chapter.number + ' gezogen.';
  }

  function pick(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  draw.addEventListener('click', () => {
    const first = pick(pool);
    const second = pick(pool.filter(chapter => chapter !== first));
    const round = [first, second].map(chapter => ({ chapter, question: pick(chapter.questions) }));
    show(round);
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify(round.map(({ chapter, question }) => [chapter.slug, question.n])));
    } catch {
      // The round is still usable on the current page.
    }
  });

  let saved;
  try {
    saved = JSON.parse(sessionStorage.getItem(sessionKey));
  } catch {
    return;
  }
  if (!Array.isArray(saved) || saved.length !== 2 || saved.some(item => !Array.isArray(item))) return;
  const [first, second] = saved.map(([slug, number]) => {
    const chapter = pool.find(item => item.slug === slug);
    return { chapter, question: chapter?.questions.find(item => item.n === number) };
  });
  if (first.question && second.question && first.chapter !== second.chapter) show([first, second]);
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
  const storageKey = progressKey(chapter.dataset.chapter);
  let lastRandom;
  let printState = [];

  const reviewed = readReviewed(chapter.dataset.chapter);
  for (const q of questions) q.check.checked = reviewed.has(q.card.id);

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

  function openLinkedAnswer() {
    const answer = document.getElementById(window.location.hash.slice(1));
    const question = questions.find(item => item.details === answer);
    if (!question) return;
    if (question.card.hidden) {
      search.value = '';
      remaining.checked = false;
      filter();
    }
    answer.open = true;
    question.card.scrollIntoView({ block: 'start' });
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
  openLinkedAnswer();
  window.addEventListener('hashchange', openLinkedAnswer);
}
