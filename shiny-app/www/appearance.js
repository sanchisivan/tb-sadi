(() => {
  const storageKey = 'red-tb-theme';
  const darkStyles = document.getElementById('dark-appearance');
  const root = document.documentElement;

  function setTheme(dark, button) {
    root.dataset.theme = dark ? 'dark' : 'light';
    darkStyles.media = dark ? 'all' : 'not all';
    button?.setAttribute('aria-pressed', String(dark));
  }

  let preferDark = false;
  try { preferDark = localStorage.getItem(storageKey) === 'dark'; }
  catch { /* Theme switching also works without persistent storage. */ }
  setTheme(preferDark);

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme-toggle');
    button.setAttribute('aria-pressed', String(preferDark));
    button.hidden = false;
    button.addEventListener('click', () => {
      const dark = root.dataset.theme !== 'dark';
      setTheme(dark, button);
      try { localStorage.setItem(storageKey, dark ? 'dark' : 'light'); }
      catch { /* The setting remains active until the page is reloaded. */ }
    });
  }, { once:true });
})();
