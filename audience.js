(() => {
    const banner = document.querySelector('#cookie-banner');
    const key = 'cookieConsent';
    let enabled = false;
    function tag() {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push(arguments);
    }
    function enable() {
        if (enabled) return;
        enabled = true;
        tag('js', new Date());
        tag('config', 'G-QZ6M04RG4V');
        if (document.querySelector('#calendar')) tag('event', 'view_concert');
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=G-QZ6M04RG4V';
        document.head.append(script);
    }
    function choose(value) {
        try { localStorage.setItem(key, value); } catch {}
        banner.hidden = true;
        if (value === 'accepted') enable();
    }
    let choice;
    try { choice = localStorage.getItem(key); } catch {}
    banner.hidden = Boolean(choice);
    if (choice === 'accepted') enable();
    if (!choice) {
        banner.setAttribute('aria-hidden', 'false');
        banner.classList.add('show');
    }
    banner.querySelector('#accept-cookies').addEventListener('click', () => choose('accepted'));
    banner.querySelector('#decline-cookies').addEventListener('click', () => choose('declined'));
    document.addEventListener('click', event => {
        const action = event.target.closest('[data-event]');
        if (!enabled || !action) return;
        const album = action.closest('[data-album]')?.dataset.album;
        const params = {};
        if (album) params.album_id = album;
        if (action instanceof HTMLAnchorElement && action.hostname !== location.hostname) {
            params.link_domain = action.hostname;
        }
        tag('event', action.dataset.event, params);
    }, true);
})();
