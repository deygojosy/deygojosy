(() => {
  const params = new URLSearchParams(location.hash.slice(1));
  const page = new URL(params.get('page') || '/', location.origin);
  const isSitePage = url => url.origin === location.origin &&
    /^\/(?:$|index\.html$|(?:musique|concerts)(?:\/[\w-]*)*\/?$|(?:epk|cookies|mentions-legales|confidentialite)\.html$)/.test(url.pathname);
  if (!isSitePage(page) || !/^\d+$/.test(params.get('album'))) {
    location.replace('/musique/');
    return;
  }

  const site = document.querySelector('#site');
  const dock = document.querySelector('aside');
  const widget = document.querySelector('#widget');
  const toggle = document.querySelector('#toggle');
  let currentAlbum;
  let initialScroll = Number(params.get('scroll'));

  function expand(open) {
    widget.hidden = !open;
    toggle.textContent = open ? 'Réduire' : 'Afficher';
    toggle.setAttribute('aria-expanded', String(open));
  }

  function selectAlbum(album, title) {
    dock.hidden = false;
    expand(true);
    if (album === currentAlbum) return;
    currentAlbum = album;
    document.querySelector('#title').textContent = title;
    const frame = document.createElement('iframe');
    frame.title = 'Lecteur Deezer · ' + title;
    frame.allow = 'autoplay; encrypted-media';
    frame.src = 'https://widget.deezer.com/widget/dark/album/' + album + '?tracklist=true';
    widget.replaceChildren(frame);
  }

  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== site.contentWindow) return;
    const data = event.data;
    if (data?.action === 'deygo-ecoute' && /^\d+$/.test(data.album) && typeof data.title === 'string') {
      selectAlbum(data.album, data.title);
    }
  });
  toggle.addEventListener('click', () => expand(widget.hidden));
  document.querySelector('#close').addEventListener('click', () => {
    widget.replaceChildren();
    currentAlbum = null;
    dock.hidden = true;
    site.focus();
  });

  site.addEventListener('load', () => {
    const doc = site.contentDocument;
    if (!doc || !isSitePage(new URL(doc.URL))) return;
    function syncAddress() {
      history.replaceState(null, '', doc.URL);
      document.title = doc.title;
    }
    syncAddress();
    site.contentWindow.addEventListener('hashchange', syncAddress);
    if (initialScroll > 0) site.contentWindow.scrollTo(0, initialScroll);
    initialScroll = 0;
    for (const link of doc.querySelectorAll('a[href]')) {
      if (!link.target && !link.hasAttribute('download') && !isSitePage(new URL(link.href))) {
        link.target = '_blank';
        link.relList.add('noopener');
      }
    }
  });

  site.src = page.href;
  selectAlbum(params.get('album'), params.get('title') || 'Deygo Josy');
})();
