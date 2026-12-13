const filter = document.querySelector('#filter');
if (filter) {
    filter.hidden = false;
    filter.querySelector('select').addEventListener('change', event => {
        for (const card of document.querySelectorAll('.card')) {
            card.hidden = Boolean(event.target.value && card.dataset.kind !== event.target.value);
            if (card.hidden) card.querySelector('details[open]')?.removeAttribute('open');
        }
    });
}
const share = document.querySelector('#share');
if (share && (navigator.share || navigator.clipboard)) {
    share.hidden = false;
    share.addEventListener('click', async () => {
        const url = document.querySelector('[rel="canonical"]').href;
        try {
            if (navigator.share) {
                await navigator.share({title: document.title, url});
            } else {
                await navigator.clipboard.writeText(url);
                document.querySelector('#status').textContent = 'Lien copié';
            }
        } catch (error) {
            if (error.name !== 'AbortError') document.querySelector('#status').textContent = url;
        }
    });
}
const play = document.querySelector('#play');
if (play && /^[a-zA-Z0-9_-]{11}$/.test(play.dataset.video)) {
    play.hidden = false;
    play.addEventListener('click', () => {
        const video = document.createElement('iframe');
        video.src = `https://www.youtube-nocookie.com/embed/${play.dataset.video}?autoplay=1`;
        video.title = 'Deygo Josy – 221';
        video.allow = 'autoplay; encrypted-media; picture-in-picture';
        video.allowFullscreen = true;
        document.querySelector('#player').append(video);
        play.hidden = true;
        video.focus();
        video.scrollIntoView({block: 'center'});
    });
}
