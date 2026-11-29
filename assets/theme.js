'use strict';

(() => {
  const key = 'gee-lernskript:theme';
  const root = document.documentElement;
  const browserColor = document.querySelector('meta[name="theme-color"]');
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = 'system';
  let selector;

  function apply() {
    const dark = preference === 'system' ? system.matches : preference === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    browserColor.content = dark ? '#101725' : '#f3f6fb';
    if (selector) selector.value = preference;
  }

  function restore() {
    try {
      const saved = localStorage.getItem(key);
      preference = saved === 'light' || saved === 'dark' ? saved : 'system';
    } catch {
      // The theme still works on the current page when storage is unavailable.
    }
    apply();
  }

  restore();
  if (system.addEventListener) system.addEventListener('change', apply);
  else system.addListener(apply);
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
  });

  document.addEventListener('DOMContentLoaded', () => {
    selector = document.getElementById('theme');
    selector.value = preference;
    selector.closest('.theme-picker').hidden = false;
    selector.addEventListener('change', () => {
      preference = selector.value;
      try {
        if (preference === 'system') localStorage.removeItem(key);
        else localStorage.setItem(key, preference);
      } catch {
        // Apply the change even when it cannot be saved.
      }
      apply();
    });
  }, { once: true });
})();
