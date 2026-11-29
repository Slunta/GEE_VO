'use strict';

const nativePlugins = window.Capacitor?.Plugins;
if (nativePlugins?.ThemeSurface || nativePlugins?.SystemBars) {
  const root = document.documentElement;
  function updateSystemBars() {
    const dark = root.dataset.theme === 'dark';
    const task = nativePlugins.ThemeSurface
      ? nativePlugins.ThemeSurface.setTheme({ dark })
      : nativePlugins.SystemBars.setStyle({ style: dark ? 'DARK' : 'LIGHT' });
    task.catch(() => {
      // The WebView theme is available even without control of the system bars.
    });
  }
  new MutationObserver(updateSystemBars).observe(root, { attributeFilter: ['data-theme'] });
  updateSystemBars();
}

const figures = document.querySelectorAll('a.figure-link');

if (figures.length) {
  const viewer = document.createElement('dialog');
  if (typeof viewer.showModal === 'function') {
    viewer.className = 'figure-viewer';
    viewer.setAttribute('aria-labelledby', 'figure-viewer-title');
    viewer.innerHTML = `
      <header class="figure-viewer-bar">
        <span class="figure-viewer-title" id="figure-viewer-title">Abbildung</span>
        <div class="figure-viewer-buttons">
          <button type="button" class="figure-viewer-zoom" aria-pressed="false">Originalgröße</button>
          <form method="dialog"><button type="submit" autofocus>Schließen</button></form>
        </div>
      </header>
      <div class="figure-viewer-scroll"><img alt=""></div>`;
    document.body.append(viewer);

    const title = viewer.querySelector('.figure-viewer-title');
    const image = viewer.querySelector('img');
    const scroll = viewer.querySelector('.figure-viewer-scroll');
    const zoom = viewer.querySelector('.figure-viewer-zoom');
    const historyKey = 'geeFigureViewer';

    function resize(fullSize) {
      image.classList.toggle('full-size', fullSize);
      zoom.setAttribute('aria-pressed', String(fullSize));
      zoom.textContent = fullSize ? 'Anpassen' : 'Originalgröße';
      scroll.scrollTo(0, 0);
    }

    zoom.addEventListener('click', () => resize(!image.classList.contains('full-size')));
    viewer.addEventListener('close', () => {
      if (history.state?.[historyKey]) history.back();
    });
    window.addEventListener('popstate', () => {
      if (viewer.open) viewer.close();
    });

    for (const figure of figures) {
      figure.addEventListener('click', (event) => {
        event.preventDefault();
        image.alt = figure.querySelector('img').alt;
        image.src = figure.href;
        title.textContent = image.alt;
        viewer.showModal();
        resize(false);
        history.pushState({ [historyKey]: true }, '');
      });
    }
  }
}
