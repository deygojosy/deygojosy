(() => {
  const players = document.querySelectorAll('.inline-listen');
  for (const player of players) {
    player.addEventListener('toggle', () => {
      if (!player.open) {
        player.querySelector('iframe')?.remove();
        return;
      }
      for (const other of players) {
        if (other !== player) other.open = false;
      }
      if (player.querySelector('iframe') || !/^\d+$/.test(player.dataset.album)) return;
      const frame = document.createElement('iframe');
      frame.title = 'Lecteur Deezer · ' + player.dataset.title;
      frame.width = '100%';
      frame.height = '360';
      frame.style.cssText = 'display:block;border:0;border-radius:10px;margin:.75rem 0';
      frame.allow = 'autoplay; encrypted-media';
      frame.src = 'https://widget.deezer.com/widget/dark/album/' + player.dataset.album + '?tracklist=true';
      player.querySelector('summary').after(frame);
    });
  }
})();
