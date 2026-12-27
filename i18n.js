/* US Construction Projects — bilingual layer (SQ/EN).
   English is the in-HTML default. Albanian strings live in each page's
   window.USCP_PAGE_SQ dictionary; elements opt in via data-i18n (text),
   data-i18n-html (inner HTML) and data-i18n-ph (placeholder) attributes.
   Language: localStorage 'uscp-lang' wins; otherwise navigator.language
   starting with "sq" -> Albanian, everything else -> English. */
(function () {
  var KEY = 'uscp-lang';

  function detect() {
    try {
      var s = localStorage.getItem(KEY);
      if (s === 'sq' || s === 'en') return s;
    } catch (e) {}
    var n = (navigator.language || 'en').toLowerCase();
    return n.indexOf('sq') === 0 ? 'sq' : 'en';
  }

  var lang = detect();
  window.USCP_LANG = lang;

  function sqDict() { return window.USCP_PAGE_SQ || {}; }
  function enDict() { return window.USCP_PAGE_EN || {}; }

  /* Lookup for JS-generated strings. Falls back to the English string,
     then to the key itself. Supports {name} substitution. */
  window.USCP_T = function (key, vars) {
    var s;
    if (lang === 'sq' && sqDict()[key]) s = sqDict()[key];
    else if (enDict()[key]) s = enDict()[key];
    else s = key;
    if (vars) {
      for (var k in vars) s = s.split('{' + k + '}').join(String(vars[k]));
    }
    return s;
  };

  function storeOrig(el, prop) {
    if (el.__uscpOrig === undefined) el.__uscpOrig = el[prop];
  }

  function apply(l) {
    lang = l;
    window.USCP_LANG = l;
    document.documentElement.setAttribute('lang', l === 'sq' ? 'sq' : 'en');
    var d = sqDict();
    var nodes, i, el, key;
    nodes = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i]; storeOrig(el, 'innerHTML'); key = el.getAttribute('data-i18n');
      if (l === 'sq' && d[key] != null) el.textContent = d[key];
      else if (l === 'en' && el.__uscpOrig !== undefined) el.innerHTML = el.__uscpOrig;
    }
    nodes = document.querySelectorAll('[data-i18n-html]');
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i]; storeOrig(el, 'innerHTML'); key = el.getAttribute('data-i18n-html');
      if (l === 'sq' && d[key] != null) el.innerHTML = d[key];
      else if (l === 'en' && el.__uscpOrig !== undefined) el.innerHTML = el.__uscpOrig;
    }
    nodes = document.querySelectorAll('[data-i18n-ph]');
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i]; storeOrig(el, 'placeholder'); key = el.getAttribute('data-i18n-ph');
      if (l === 'sq' && d[key] != null) el.setAttribute('placeholder', d[key]);
      else if (l === 'en' && el.__uscpOrig !== undefined) el.setAttribute('placeholder', el.__uscpOrig);
    }
    if (d.__title) {
      if (document.__uscpTitle === undefined) document.__uscpTitle = document.title;
      document.title = l === 'sq' ? d.__title : document.__uscpTitle;
    }
    var links = document.querySelectorAll('[data-setlang]');
    for (i = 0; i < links.length; i++) {
      if (links[i].getAttribute('data-setlang') === l) links[i].classList.add('uscp-lang-on');
      else links[i].classList.remove('uscp-lang-on');
    }
    if (typeof window.USCP_ONLANGCHANGE === 'function') {
      try { window.USCP_ONLANGCHANGE(l); } catch (e) {}
    }
  }

  window.USCP_SETLANG = function (l) {
    if (l !== 'sq' && l !== 'en') return;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    apply(l);
  };

  function init() {
    var st = document.createElement('style');
    st.textContent =
      '.langsw{white-space:nowrap;font-weight:700}' +
      '.langsw a{color:#cfdde9;text-decoration:none;margin:0 2px}' +
      '.langsw a:hover{color:#fff}' +
      '.langsw .uscp-lang-on{color:#c9a45c;text-decoration:underline}' +
      '.langsw-sep{color:#5d7d99;margin:0 1px}';
    document.head.appendChild(st);
    var links = document.querySelectorAll('[data-setlang]');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function (ev) {
        ev.preventDefault();
        window.USCP_SETLANG(this.getAttribute('data-setlang'));
      });
    }
    if (lang === 'sq') apply('sq');
    else {
      document.documentElement.setAttribute('lang', 'en');
      var on = document.querySelectorAll('[data-setlang="en"]');
      for (var j = 0; j < on.length; j++) on[j].classList.add('uscp-lang-on');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
