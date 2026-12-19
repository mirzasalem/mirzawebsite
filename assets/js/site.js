// The site works without this script. It adds two things to the home page:
// 1. The menu marks the section that is on the screen.
// 2. YouTube videos play on the page when their picture is clicked.
(function () {
  'use strict';

  // ---------- 1. Menu ----------
  // Each menu link lists its sections in data-sections="..."

  var header = document.querySelector('.site-header');
  var sections = [];
  var marked = null;
  var waiting = false;

  header.querySelectorAll('a[data-sections]').forEach(function (link) {
    link.dataset.sections.split(' ').forEach(function (id) {
      var box = document.getElementById(id);
      if (box) sections.push({ id: id, box: box, link: link });
    });
  });

  function markSection() {
    waiting = false;

    // The current section is the last one whose heading has come up to the header
    var line = Math.max(0, header.getBoundingClientRect().bottom) + 140;
    var reached = sections.filter(function (section) {
      return section.box.getBoundingClientRect().top <= line;
    });
    var current = reached[reached.length - 1] || sections[0];

    // In a tall window, the last sections cannot come up that far
    var left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
    if (window.scrollY > 0 && left < 2) {
      current = sections.find(function (section) {
        return '#' + section.id === location.hash && reached.indexOf(section) < 0;
      }) || sections[sections.length - 1];
    }

    if (current.link === marked) return;
    sections.forEach(function (section) { section.link.removeAttribute('aria-current'); });
    current.link.setAttribute('aria-current', 'true');
    marked = current.link;
  }

  function update() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(markSection);
  }

  if (sections.length) {
    ['scroll', 'resize', 'hashchange', 'load'].forEach(function (name) {
      window.addEventListener(name, update, { passive: true });
    });
    update();
  }

  // ---------- 2. Videos ----------
  // YouTube's player does not work in a page opened straight from disk, so there the links open YouTube

  if (!location.protocol.startsWith('http')) return;

  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[data-video]');
    var newTab = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
    if (!link || newTab) return;

    event.preventDefault();

    var player = document.createElement('iframe');
    player.className = 'video-player';
    player.title = link.querySelector('img').alt.replace('Play video: ', '');
    player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.video + '?autoplay=1&rel=0';

    link.replaceWith(player);
    player.focus();
  });
})();
