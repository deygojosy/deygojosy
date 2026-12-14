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
        const destination = new URL(document.querySelector('[rel="canonical"]').href);
        const track = new URLSearchParams(location.search).get('piste');
        if (/^\d+$/.test(track)) destination.searchParams.set('piste', track);
        const url = destination.href;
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
