// Which language this visitor reads: Swedish if that is the first one the browser asks for, else English. ?lang=sv or ?lang=en wins.
// An ordinary script, not a module: it runs before anything is painted. The build writes it into index.html (vite.config.js, first-words).
(function () {
  var asked = /[?&]lang=(sv|en)\b/.exec(location.search), first = (navigator.languages && navigator.languages[0]) || navigator.language || '';
  document.documentElement.lang = asked ? asked[1] : /^sv\b/i.test(first) ? 'sv' : 'en';

  /** Puts what stands in the page itself, in elements with data-t, into Swedish. sv: { English: Swedish }, as in sv.js. */
  window.__inSwedish = function (sv) {
    if (document.documentElement.lang !== 'sv') return;
    document.querySelectorAll('[data-t]').forEach(function (el) {
      var english = el.textContent.trim().replace(/\s+/g, ' ');
      if (!el.childElementCount && sv[english]) el.textContent = sv[english];
      ['title', 'aria-label', 'content'].forEach(function (name) {
        var word = sv[el.getAttribute(name)];
        if (word) el.setAttribute(name, word);
      });
    });
  };

  // Whoever chose a language in the address keeps it on the other pages.
  if (asked) ['click', 'auxclick'].forEach(function (type) {
    addEventListener(type, function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (a && a.origin === location.origin && !/[?&]lang=/.test(a.search)) a.search += (a.search ? '&' : '?') + 'lang=' + asked[1];
    }, true);
  });
})();
