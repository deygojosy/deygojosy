(() => {
  function openPlayer(album, title) {
    if (!/^\d+$/.test(album)) return;
    if (window.parent !== window) {
      window.parent.postMessage({action: 'deygo-ecoute', album, title}, location.origin);
      return;
    }
    const options = new URLSearchParams({
      page: location.pathname + location.search + location.hash,
      album, title, scroll: String(Math.round(scrollY))
    });
    location.replace('/lecteur.html#' + options);
  }

  for (const card of document.querySelectorAll('.inline-listen')) {
    card.querySelector('summary').addEventListener('click', event => {
      event.preventDefault();
      openPlayer(card.dataset.album, card.dataset.title);
    });
  }
  const button = document.querySelector('.launch-player');
  if (button) {
    button.hidden = false;
    button.addEventListener('click', () => {
      openPlayer(button.closest('.listening').dataset.album, document.querySelector('h1').textContent);
    });
  }
})();
