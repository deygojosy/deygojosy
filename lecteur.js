(() => {
  const params = new URLSearchParams(location.hash.slice(1));
  const page = new URL(params.get('page') || '/', location.origin);
  const isSitePage = url => url.origin === location.origin &&
    /^\/(?:$|index\.html$|(?:musique|concerts|actualites|tournee|videos)(?:\/[\w-]*)*\/?$|(?:epk|cookies|mentions-legales|confidentialite)\.html$)/.test(url.pathname);
  if (!isSitePage(page) || !/^\d+$/.test(params.get('album'))) {
    location.replace('/musique/');
    return;
  }

  const site = document.querySelector('#site');
  const dock = document.querySelector('aside');
  const widget = document.querySelector('#widget');
  const toggle = document.querySelector('#toggle');
  const catalog = JSON.parse(document.querySelector('#catalog').textContent);
  const shareButton = document.querySelector('#share-track');
  const sharing = document.querySelector('#sharing');
  const choice = document.querySelector('#track-choice');
  const feedback = document.querySelector('#feedback');
  const nativeShare = document.querySelector('#native-share');
  let currentAlbum;
  let currentTrack;

  function shareInfo() {
    const url = new URL('/musique/' + catalog[currentAlbum].slug + '/', location.origin);
    url.searchParams.set('piste', choice.value);
    return {title: choice.selectedOptions[0].textContent + ' · Deygo Josy', url: url.href};
  }

  function updateShareLink() {
    const info = shareInfo();
    feedback.textContent = '';
    document.querySelector('#whatsapp').href = 'https://wa.me/?text=' + encodeURIComponent(info.title + ' ' + info.url);
  }

  function showSharing(open) {
    sharing.hidden = !open;
    shareButton.setAttribute('aria-expanded', String(open));
  }

  shareButton.addEventListener('click', () => showSharing(sharing.hidden));
  choice.addEventListener('change', updateShareLink);
  document.querySelector('#copy-link').addEventListener('click', async () => {
    const url = shareInfo().url;
    try {
      await navigator.clipboard.writeText(url);
      feedback.textContent = 'Lien copié';
    } catch {
      feedback.textContent = url;
    }
  });
  if (navigator.share) {
    nativeShare.hidden = false;
    nativeShare.addEventListener('click', async () => {
      try { await navigator.share(shareInfo()); }
      catch (error) { if (error.name !== 'AbortError') feedback.textContent = shareInfo().url; }
    });
  }
  let initialScroll = Number(params.get('scroll'));

  function expand(open) {
    widget.hidden = !open;
    toggle.textContent = open ? 'Réduire' : 'Afficher';
    toggle.setAttribute('aria-expanded', String(open));
  }

  function selectAlbum(album, title, track) {
    dock.hidden = false;
    expand(true);
    const tracks = catalog[album]?.tracks || [];
    const selected = tracks.find(([id]) => id === track);
    if (album === currentAlbum && selected?.[0] === currentTrack) return;
    currentTrack = selected?.[0];
    currentAlbum = album;
    showSharing(false);
    shareButton.hidden = tracks.length === 0;
    choice.replaceChildren(...tracks.map(([id, name]) => new Option(name, id)));
    if (selected) choice.value = currentTrack;
    document.querySelector('#track-label').hidden = tracks.length < 2;
    if (tracks.length) updateShareLink();
    if (selected) title = selected[1];
    document.querySelector('#title').textContent = title;
    const frame = document.createElement('iframe');
    frame.title = 'Lecteur Deezer · ' + title;
    frame.allow = 'autoplay; encrypted-media';
    frame.src = 'https://widget.deezer.com/widget/dark/' + (selected ? 'track/' + currentTrack : 'album/' + album) + '?tracklist=true';
    widget.replaceChildren(frame);
  }

  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== site.contentWindow) return;
    const data = event.data;
    if (data?.action === 'deygo-clip') stopAudio();
    if (data?.action === 'deygo-ecoute' && /^\d+$/.test(data.album) && typeof data.title === 'string') {
      selectAlbum(data.album, data.title, data.track);
    }
  });
  toggle.addEventListener('click', () => expand(widget.hidden));
  function stopAudio() {
    widget.replaceChildren();
    currentAlbum = null;
    dock.hidden = true;
  }
  document.querySelector('#close').addEventListener('click', () => {
    stopAudio();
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
  selectAlbum(params.get('album'), params.get('title') || 'Deygo Josy', params.get('track'));
})();
