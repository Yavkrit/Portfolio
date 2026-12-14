/* yavkrit.in — studio tour: active room in the nav + "walk into the room" transition */
(function () {
  var doc = document.documentElement;
  var page = document.body.getAttribute('data-page') || 'home';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // active room
  Array.prototype.forEach.call(document.querySelectorAll('.tour-links a, .menu nav a'), function (a) {
    var key = (a.getAttribute('href') || '').replace(/^\//, '') || 'home';
    if (key === page) { a.classList.add('is-active'); a.setAttribute('aria-current', 'page'); }
  });

  // walking: zoom the scene into the target object, fade, then navigate
  var label = document.getElementById('walk-label');
  function walk(a, e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var href = a.getAttribute('href');
    if (!href || reduce) return;
    e.preventDefault();
    var scene = document.querySelector('.scene');
    var top = window.scrollY < window.innerHeight * 0.6;
    if (scene && top && a.hasAttribute('data-fx')) {
      scene.style.transformOrigin = a.getAttribute('data-fx') + '% ' + a.getAttribute('data-fy') + '%';
    }
    var name = (a.querySelector('b') || a.querySelector('.next-name') || a).textContent.replace(/[→\d]/g, '').trim();
    if (label) label.textContent = 'Walking to ' + (name || 'the next room') + '…';
    document.body.classList.remove('menu-open');
    doc.classList.add('is-walking');
    setTimeout(function () { window.location.href = href; }, top ? 950 : 600);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-walk], a[data-walk-home]');
    if (a) walk(a, e);
  });
  // coming back via the back button restores a frozen page: undo the walk
  window.addEventListener('pageshow', function (e) { if (e.persisted) doc.classList.remove('is-walking'); });

  // gentle parallax on the studio scene (fine pointers only)
  var studio = document.querySelector('.studio .scene-window');
  if (studio && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var raf = 0, mx = 0, my = 0;
    window.addEventListener('pointermove', function (e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 5; my = (e.clientY / window.innerHeight - 0.5) * -4;
      if (!raf) raf = requestAnimationFrame(function () { studio.style.transform = 'perspective(1400px) rotateY(' + mx.toFixed(2) + 'deg) rotateX(' + my.toFixed(2) + 'deg)'; raf = 0; });
    }, { passive: true });
    studio.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)';
  }
})();
