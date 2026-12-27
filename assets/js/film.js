// Video button of the landing page. Independent of the other scripts, so an error there cannot stop it.
// The button is a normal link to YouTube. Here it opens the player in a window on the page instead;
// the player is loaded only after a click and removed when the window closes.
{
const watch = document.getElementById('watch'), film = document.getElementById('film'), place = film && film.querySelector('.yt');
if (watch && place && film.showModal) {
  watch.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // new tab or window, as for every link
    e.stopImmediatePropagation();
    try {
      if (!film.open) film.showModal();
      const f = document.createElement('iframe');
      f.title = 'Video about BehaveAgent'; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true;
      f.src = `https://www.youtube-nocookie.com/embed/${place.dataset.youtube}?autoplay=1&rel=0&playsinline=1`;
      place.replaceChildren(f); e.preventDefault();
    } catch { if (film.open) film.close(); }   // the link then opens YouTube
  });
  film.addEventListener('close', () => place.replaceChildren());
  film.addEventListener('click', e => { if (e.target === film) film.close(); });
}
}
