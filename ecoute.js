(() => {
  function openPlayer(album, title, track = '') {
    if (!/^\d+$/.test(album)) return;
    document.querySelector('#player')?.replaceChildren();
    if (window.parent !== window) {
      window.parent.postMessage({action: 'deygo-ecoute', album, title, track}, location.origin);
      return;
    }
    const options = new URLSearchParams({
      page: location.pathname + location.search + location.hash,
      album, title, track, scroll: String(Math.round(scrollY))
    });
    location.replace('/lecteur.html#' + options);
  }

  for (const card of document.querySelectorAll('.inline-listen')) {
    card.querySelector('summary').addEventListener('click', event => {
      event.preventDefault();
      openPlayer(card.dataset.album, card.dataset.title);
    });
  }
  for (const cover of document.querySelectorAll('.discovery-play')) {
    cover.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openPlayer(cover.dataset.album, cover.dataset.title);
    });
  }
  const button = document.querySelector('.launch-player');
  if (button) {
    const track = new URLSearchParams(location.search).get('piste');
    if (window.parent === window && /^\d+$/.test(track)) {
      openPlayer(button.closest('.listening').dataset.album, document.querySelector('h1').textContent, track);
    }
    button.hidden = false;
    button.addEventListener('click', () => {
      openPlayer(button.closest('.listening').dataset.album, document.querySelector('h1').textContent);
    });
  }
})();
