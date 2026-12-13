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

  const player = document.querySelector('#player');
  for (const link of document.querySelectorAll('a[data-clip]')) {
    link.addEventListener('click', event => {
      if (!player || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const url = new URL(link.href);
      const id = url.searchParams.get('v');
      if (!['www.youtube.com', 'youtube.com'].includes(url.hostname) || !/^[\w-]{11}$/.test(id)) return;
      event.preventDefault();
      if (window !== window.parent) window.parent.postMessage({action: 'deygo-clip'}, location.origin);
      const video = document.createElement('iframe');
      video.title = link.textContent.trim();
      video.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      video.allowFullscreen = true;
      video.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1';
      const fallback = document.createElement('a');
      fallback.href = link.href;
      fallback.target = '_blank';
      fallback.rel = 'noopener';
      fallback.textContent = 'Ouvrir sur YouTube';
      player.replaceChildren(video, fallback);
      video.focus();
      video.scrollIntoView({block: 'center'});
    });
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
