/* Shared control bar: language switcher (EN|PL, remembers choice) + walkthrough credit link.
   Loaded by every content page in /en and /pl. Path-agnostic. */
(function () {
  var path = location.pathname;
  var file = path.substring(path.lastIndexOf('/') + 1) || 'index.html';
  var isPL = /\/pl\//.test(path);
  var enHref = (isPL ? '../en/' : './') + file;
  var plHref = (isPL ? './' : '../pl/') + file;

  function remember(lang) { try { localStorage.setItem('lang', lang); } catch (e) {} }

  var bar = document.createElement('div');
  bar.setAttribute('role', 'navigation');
  bar.style.cssText =
    'position:fixed;top:10px;right:12px;z-index:9999;font-family:"Courier New",monospace;font-size:12px;' +
    'display:flex;gap:9px;align-items:center;background:rgba(4,18,10,.9);border:1px solid #12492b;' +
    'border-radius:6px;padding:5px 10px;box-shadow:0 0 12px rgba(0,0,0,.5)';

  var wt = document.createElement('a');
  wt.href = 'https://lemmings19.github.io/fallout-2-walkthrough/';
  wt.target = '_blank'; wt.rel = 'noopener';
  wt.textContent = isPL ? '📖 Poradnik' : '📖 Walkthrough';
  wt.title = 'Nearly Ultimate Fallout 2 Guide (lemmings19)';
  wt.style.cssText = 'color:#ffb641;text-decoration:none;border-bottom:1px dotted #0f7a45';

  var sep = document.createElement('span');
  sep.textContent = '|'; sep.style.color = '#0f7a45';

  var en = document.createElement('a');
  en.href = enHref; en.textContent = 'EN';
  en.addEventListener('click', function () { remember('en'); });

  var slash = document.createElement('span');
  slash.textContent = '/'; slash.style.color = '#0f7a45';

  var pl = document.createElement('a');
  pl.href = plHref; pl.textContent = 'PL';
  pl.addEventListener('click', function () { remember('pl'); });

  [en, pl].forEach(function (a) {
    a.style.cssText = 'text-decoration:none;padding:1px 6px;border-radius:3px;color:#8dffbf';
  });
  var active = isPL ? pl : en;
  active.style.background = 'rgba(37,255,134,.18)';
  active.style.color = '#25ff86';

  bar.appendChild(wt);
  bar.appendChild(sep);
  bar.appendChild(en);
  bar.appendChild(slash);
  bar.appendChild(pl);

  if (document.body) document.body.appendChild(bar);
  else document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(bar); });
})();
