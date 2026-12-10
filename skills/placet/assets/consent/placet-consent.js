/*! placet-consent v1.0.0 | MIT License | https://github.com/rlpb/placet
 *
 * Dependency-free cookie/consent manager built to the Italian Garante's
 * cookie guidelines (10 June 2021) and GDPR/ePrivacy:
 *  - nothing non-essential runs before an explicit opt-in;
 *  - "X" closes the banner and keeps the default (= refuse);
 *  - Accept / Refuse / Customise have identical size, weight and colour;
 *  - granular categories, all off by default (no pre-ticked boxes);
 *  - the choice is stored (technical storage, no consent needed) and the
 *    banner is not shown again for at least 6 months unless you bump `version`;
 *  - consent can be withdrawn at any time from any [data-consent-open] link.
 *
 * Usage (see example.html):
 *   <link rel="stylesheet" href="/placet-consent.css">
 *   <script type="application/json" id="placet-consent-config">{ "policyUrl": "/cookie-policy" }</script>
 *   <script src="/placet-consent.js" defer></script>
 *   <script type="text/plain" data-consent="analytics" src="https://..."></script>
 *   <iframe data-consent="media" data-src="https://www.youtube-nocookie.com/embed/ID" title="..."></iframe>
 *   <a href="#cookie-preferences" data-consent-open>Preferenze cookie</a>
 */
(function () {
  'use strict';
  if (window.PlacetConsent) return;

  var doc = document;
  // Config: window.placetConsentConfig, or (CSP-friendly, no inline JS)
  // <script type="application/json" id="placet-consent-config">{...}</script>
  var user = window.placetConsentConfig || (function () {
    var n = doc.getElementById('placet-consent-config');
    if (!n) return {};
    try { return JSON.parse(n.textContent); } catch (e) { return {}; }
  })();
  var lang = String(user.lang || doc.documentElement.getAttribute('lang') || 'it').slice(0, 2).toLowerCase();

  var I18N = {
    it: {
      bannerLabel: 'Informativa sui cookie',
      title: 'Cookie su questo sito',
      text: 'Usiamo cookie tecnici necessari al sito e, solo con il tuo consenso, gli strumenti elencati nelle preferenze. Con la X chiudi senza accettare. Puoi cambiare idea quando vuoi da "Preferenze cookie" in fondo alla pagina.',
      policy: 'Cookie policy',
      accept: 'Accetta tutti',
      reject: 'Rifiuta',
      customize: 'Personalizza',
      close: 'Chiudi e continua senza accettare',
      prefsTitle: 'Preferenze cookie',
      prefsText: 'Scegli quali categorie attivare. Le categorie non necessarie sono disattivate finché non le attivi tu.',
      save: 'Salva le scelte',
      rejectAll: 'Rifiuta tutti',
      acceptAll: 'Accetta tutti',
      closePrefs: 'Chiudi le preferenze senza modificare',
      necessary: 'Necessari',
      necessaryDesc: 'Indispensabili per il funzionamento del sito e per ricordare le tue scelte. Sempre attivi.',
      alwaysOn: 'Sempre attivi',
      embedText: 'Questo contenuto è fornito da {provider}, che riceverà alcuni tuoi dati (ad es. indirizzo IP) e potrebbe usare cookie.',
      embedLoad: 'Carica il contenuto',
      embedAlways: 'Consenti sempre ({category})'
    },
    en: {
      bannerLabel: 'Cookie notice',
      title: 'Cookies on this site',
      text: 'We use technical cookies the site needs and, only with your consent, the tools listed in the preferences. The X closes without accepting. You can change your mind at any time from "Cookie preferences" at the bottom of the page.',
      policy: 'Cookie policy',
      accept: 'Accept all',
      reject: 'Reject',
      customize: 'Customise',
      close: 'Close and continue without accepting',
      prefsTitle: 'Cookie preferences',
      prefsText: 'Choose which categories to enable. Non-essential categories stay off until you switch them on.',
      save: 'Save choices',
      rejectAll: 'Reject all',
      acceptAll: 'Accept all',
      closePrefs: 'Close preferences without changes',
      necessary: 'Necessary',
      necessaryDesc: 'Required for the site to work and to remember your choices. Always on.',
      alwaysOn: 'Always on',
      embedText: 'This content is provided by {provider}, which will receive some of your data (e.g. IP address) and may use cookies.',
      embedLoad: 'Load content',
      embedAlways: 'Always allow ({category})'
    }
  };
  var T = merge(I18N[lang] || I18N.en, user.texts || {});

  var DEFAULT_CATEGORIES = {
    it: [
      { id: 'analytics', title: 'Statistiche', description: 'Ci aiutano a capire come viene usato il sito, in forma aggregata.' },
      { id: 'marketing', title: 'Marketing', description: 'Servono a mostrarti pubblicità pertinente e a misurarne l’efficacia.' },
      { id: 'media', title: 'Contenuti esterni', description: 'Video, mappe e altri contenuti incorporati da servizi di terze parti.' }
    ],
    en: [
      { id: 'analytics', title: 'Statistics', description: 'Help us understand, in aggregate, how the site is used.' },
      { id: 'marketing', title: 'Marketing', description: 'Used to show relevant advertising and measure its effectiveness.' },
      { id: 'media', title: 'External content', description: 'Videos, maps and other content embedded from third-party services.' }
    ]
  };

  var cfg = {
    version: String(user.version || '1'),
    // Garante: do not ask again for at least 6 months after a choice.
    maxAgeDays: Math.max(183, Number(user.maxAgeDays) || 365),
    storageKey: user.storageKey || 'placet-consent',
    policyUrl: user.policyUrl || '/cookie-policy',
    categories: user.categories || DEFAULT_CATEGORIES[lang] || DEFAULT_CATEGORIES.en,
    respectGPC: user.respectGPC !== false,
    googleConsentMode: user.googleConsentMode !== false,
    reloadOnRevoke: user.reloadOnRevoke !== false,
    logEndpoint: user.logEndpoint || null,
    cookiesToDelete: user.cookiesToDelete || {
      analytics: ['_ga', '_ga_*', '_gid', '_gat*', '_pk_*', '_hj*', '_clck', '_clsk', 'mp_*', 'ajs_*'],
      marketing: ['_fbp', '_fbc', '_gcl_*', '_ttp', '_uetsid', '_uetvid', 'li_*', '_pin_*']
    }
  };

  var state = null;
  var bannerEl = null;
  var modalEl = null;
  var lastFocus = null;

  // ---------- utilities ----------
  function merge(a, b) {
    var o = {}, k;
    for (k in a) if (Object.prototype.hasOwnProperty.call(a, k)) o[k] = a[k];
    for (k in b) if (Object.prototype.hasOwnProperty.call(b, k)) o[k] = b[k];
    return o;
  }
  function el(tag, attrs, children) {
    var n = doc.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
      if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function uid() {
    var a = new Uint8Array(12);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function catIds() { return cfg.categories.map(function (c) { return c.id; }); }
  function catTitle(id) {
    for (var i = 0; i < cfg.categories.length; i++) if (cfg.categories[i].id === id) return cfg.categories[i].title;
    return id;
  }

  // ---------- storage (technical, exempt from consent) ----------
  function readCookie(name) {
    var parts = doc.cookie ? doc.cookie.split('; ') : [];
    for (var i = 0; i < parts.length; i++) {
      var idx = parts[i].indexOf('=');
      if (parts[i].slice(0, idx) === name) return decodeURIComponent(parts[i].slice(idx + 1));
    }
    return null;
  }
  function writeCookie(name, value, days) {
    var secure = location.protocol === 'https:' ? '; Secure' : '';
    doc.cookie = name + '=' + encodeURIComponent(value) + '; Max-Age=' + Math.round(days * 86400) + '; Path=/; SameSite=Lax' + secure;
  }
  function read() {
    var raw = null;
    try { raw = window.localStorage.getItem(cfg.storageKey); } catch (e) { /* storage blocked */ }
    if (!raw) raw = readCookie(cfg.storageKey);
    if (!raw) return null;
    try {
      var s = JSON.parse(raw);
      if (!s || s.v !== cfg.version || typeof s.ts !== 'number' || !s.cats) return null;
      if (Date.now() - s.ts > cfg.maxAgeDays * 86400000) return null;
      return s;
    } catch (e) { return null; }
  }
  function write(s) {
    var raw = JSON.stringify(s), ok = false;
    try { window.localStorage.setItem(cfg.storageKey, raw); ok = true; } catch (e) { /* fall back */ }
    if (!ok) writeCookie(cfg.storageKey, raw, cfg.maxAgeDays);
  }

  // ---------- Google Consent Mode v2 (basic: tags stay blocked until consent) ----------
  function gcm(kind, cats) {
    if (!cfg.googleConsentMode) return;
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') window.gtag = function () { window.dataLayer.push(arguments); };
    var g = function (v) { return v ? 'granted' : 'denied'; };
    var payload = {
      analytics_storage: g(cats.analytics),
      ad_storage: g(cats.marketing),
      ad_user_data: g(cats.marketing),
      ad_personalization: g(cats.marketing),
      functionality_storage: g(cats.preferences || cats.functional),
      personalization_storage: g(cats.preferences || cats.functional),
      security_storage: 'granted'
    };
    if (kind === 'default') payload.wait_for_update = 500;
    window.gtag('consent', kind, payload);
  }

  // ---------- cookie clean-up on withdrawal ----------
  function deleteCookies(patterns) {
    if (!patterns || !patterns.length || !doc.cookie) return;
    var names = doc.cookie.split('; ').map(function (p) { return p.split('=')[0]; });
    var host = location.hostname.split('.');
    var domains = [''];
    for (var i = 0; i < host.length - 1; i++) domains.push('; Domain=.' + host.slice(i).join('.'));
    names.forEach(function (name) {
      var match = patterns.some(function (p) {
        var re = new RegExp('^' + p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
        return re.test(name);
      });
      if (!match) return;
      domains.forEach(function (d) {
        doc.cookie = name + '=; Max-Age=0; Path=/' + d;
      });
    });
  }

  // ---------- activation of blocked elements ----------
  function activate(node) {
    if (node.hasAttribute('data-consent-done')) return;
    node.setAttribute('data-consent-done', '');
    if (node.tagName === 'SCRIPT') {
      var s = doc.createElement('script');
      for (var i = 0; i < node.attributes.length; i++) {
        var a = node.attributes[i];
        if (a.name === 'type' || a.name === 'data-consent' || a.name === 'data-type' || a.name === 'data-consent-done') continue;
        s.setAttribute(a.name, a.value);
      }
      s.type = node.getAttribute('data-type') || 'text/javascript';
      if (!node.src) s.text = node.text;
      else if (!node.hasAttribute('async')) s.async = false; // keep document order
      node.parentNode.insertBefore(s, node.nextSibling);
      return;
    }
    ['src', 'srcset', 'href', 'poster'].forEach(function (attr) {
      var v = node.getAttribute('data-' + attr);
      if (v) { node.setAttribute(attr, v); node.removeAttribute('data-' + attr); }
    });
    node.hidden = false;
    var ph = node.previousElementSibling;
    if (ph && ph.hasAttribute('data-consent-placeholder')) ph.parentNode.removeChild(ph);
  }

  function providerOf(node) {
    var p = node.getAttribute('data-provider');
    if (p) return p;
    try { return new URL(node.getAttribute('data-src') || '', location.href).hostname.replace(/^www\./, ''); }
    catch (e) { return lang === 'it' ? 'un servizio di terze parti' : 'a third-party service'; }
  }

  function placeholderFor(node) {
    if (node.tagName === 'SCRIPT' || node.hasAttribute('data-consent-done')) return;
    if (!node.hasAttribute('data-src')) return;
    var prev = node.previousElementSibling;
    if (prev && prev.hasAttribute('data-consent-placeholder')) return;
    var cat = node.getAttribute('data-consent');
    node.hidden = true;
    var loadBtn = el('button', { type: 'button', 'class': 'cc-btn', text: T.embedLoad });
    var alwaysBtn = el('button', { type: 'button', 'class': 'cc-btn', text: T.embedAlways.replace('{category}', catTitle(cat)) });
    var box = el('div', { 'class': 'cc-embed', 'data-consent-placeholder': '' }, [
      el('p', { text: T.embedText.replace('{provider}', providerOf(node)) }),
      el('div', { 'class': 'cc-actions' }, [loadBtn, alwaysBtn])
    ]);
    var w = node.getAttribute('width'), h = node.getAttribute('height');
    if (w && h && !isNaN(w) && !isNaN(h)) box.style.aspectRatio = w + ' / ' + h;
    loadBtn.addEventListener('click', function () { activate(node); });
    alwaysBtn.addEventListener('click', function () {
      var cats = currentCats();
      cats[cat] = true;
      save(cats, 'embed');
    });
    node.parentNode.insertBefore(box, node);
  }

  function currentCats() {
    var cats = {};
    catIds().forEach(function (id) { cats[id] = !!(state && state.cats[id]); });
    return cats;
  }

  function apply() {
    var cats = currentCats();
    var nodes = doc.querySelectorAll('[data-consent]:not([data-consent-done])');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (cats[n.getAttribute('data-consent')]) activate(n);
      else placeholderFor(n);
    }
  }

  // ---------- save ----------
  function save(cats, method) {
    var before = currentCats();
    var revoked = catIds().filter(function (id) { return before[id] && !cats[id]; });
    state = { v: cfg.version, ts: Date.now(), id: (state && state.id) || uid(), method: method, cats: cats };
    write(state);
    gcm('update', cats);
    hideBanner();
    closePrefs();
    if (cfg.logEndpoint && navigator.sendBeacon) {
      try {
        navigator.sendBeacon(cfg.logEndpoint, JSON.stringify({ id: state.id, ts: state.ts, v: state.v, method: method, cats: cats, page: location.pathname }));
      } catch (e) { /* logging is best effort */ }
    }
    try { doc.dispatchEvent(new CustomEvent('placet:consent', { detail: { cats: cats, method: method } })); } catch (e) { /* old browsers */ }
    if (revoked.length) {
      revoked.forEach(function (id) { deleteCookies(cfg.cookiesToDelete[id]); });
      // Scripts that already ran cannot be unloaded: reload to stop them.
      if (cfg.reloadOnRevoke) { location.reload(); return; }
    }
    apply();
  }
  function allCats(v) {
    var cats = {};
    catIds().forEach(function (id) { cats[id] = v; });
    return cats;
  }

  // ---------- banner ----------
  function setScrollPadding(on) {
    // Keeps focused elements from being hidden behind the banner (WCAG 2.4.11).
    doc.documentElement.style.scrollPaddingBottom = on && bannerEl ? (bannerEl.offsetHeight + 16) + 'px' : '';
  }
  function showBanner() {
    if (bannerEl) return;
    var titleId = 'cc-title', descId = 'cc-desc';
    var x = el('button', { type: 'button', 'class': 'cc-x', 'aria-label': T.close, 'data-cc': 'close' });
    x.innerHTML = '<span aria-hidden="true">&times;</span>';
    var policy = el('a', { href: cfg.policyUrl, text: T.policy });
    var p = el('p', { id: descId, text: T.text + ' ' });
    p.appendChild(policy);
    bannerEl = el('div', { 'class': 'cc-banner', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': titleId, 'aria-describedby': descId, 'aria-label': T.bannerLabel }, [
      x,
      el('h2', { id: titleId, 'class': 'cc-title', text: T.title }),
      p,
      el('div', { 'class': 'cc-actions' }, [
        el('button', { type: 'button', 'class': 'cc-btn', 'data-cc': 'reject', text: T.reject }),
        el('button', { type: 'button', 'class': 'cc-btn', 'data-cc': 'customize', text: T.customize }),
        el('button', { type: 'button', 'class': 'cc-btn', 'data-cc': 'accept', text: T.accept })
      ])
    ]);
    bannerEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-cc]') : null;
      if (!b) return;
      var a = b.getAttribute('data-cc');
      if (a === 'accept') save(allCats(true), 'accept');
      else if (a === 'reject') save(allCats(false), 'reject');
      else if (a === 'close') save(allCats(false), 'close');
      else if (a === 'customize') openPrefs();
    });
    // First in the DOM = first in the tab order and read first by screen readers.
    doc.body.insertBefore(bannerEl, doc.body.firstChild);
    setScrollPadding(true);
  }
  function hideBanner() {
    if (!bannerEl) return;
    bannerEl.parentNode.removeChild(bannerEl);
    bannerEl = null;
    setScrollPadding(false);
  }

  // ---------- preferences dialog ----------
  function buildPrefs() {
    var cats = currentCats();
    var titleId = 'cc-prefs-title';
    var list = el('div', { 'class': 'cc-cats' });
    list.appendChild(el('div', { 'class': 'cc-cat' }, [
      el('label', {}, [
        el('input', { type: 'checkbox', checked: '', disabled: '' }),
        el('span', { 'class': 'cc-cat-title', text: T.necessary + ' (' + T.alwaysOn + ')' })
      ]),
      el('p', { text: T.necessaryDesc })
    ]));
    cfg.categories.forEach(function (c) {
      var input = el('input', { type: 'checkbox', name: c.id, 'data-cat': c.id });
      input.checked = !!cats[c.id];
      var descId = 'cc-desc-' + c.id;
      input.setAttribute('aria-describedby', descId);
      list.appendChild(el('div', { 'class': 'cc-cat' }, [
        el('label', {}, [input, el('span', { 'class': 'cc-cat-title', text: c.title })]),
        el('p', { id: descId, text: c.description || '' })
      ]));
    });
    var closeBtn = el('button', { type: 'button', 'class': 'cc-x', 'aria-label': T.closePrefs, 'data-cc': 'dismiss' });
    closeBtn.innerHTML = '<span aria-hidden="true">&times;</span>';
    var policy = el('a', { href: cfg.policyUrl, text: T.policy });
    var intro = el('p', { text: T.prefsText + ' ' });
    intro.appendChild(policy);
    var d = el('dialog', { 'class': 'cc-modal', 'aria-labelledby': titleId }, [
      el('div', { 'class': 'cc-form' }, [
        closeBtn,
        el('h2', { id: titleId, 'class': 'cc-title', text: T.prefsTitle }),
        intro,
        list,
        el('div', { 'class': 'cc-actions' }, [
          el('button', { type: 'button', 'class': 'cc-btn', 'data-cc': 'reject-all', text: T.rejectAll }),
          el('button', { type: 'button', 'class': 'cc-btn', 'data-cc': 'save', text: T.save }),
          el('button', { type: 'button', 'class': 'cc-btn', 'data-cc': 'accept-all', text: T.acceptAll })
        ])
      ])
    ]);
    d.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-cc]') : null;
      if (!b) return;
      var a = b.getAttribute('data-cc');
      if (a === 'accept-all') save(allCats(true), 'accept');
      else if (a === 'reject-all') save(allCats(false), 'reject');
      else if (a === 'dismiss') closePrefs();
      else if (a === 'save') {
        var chosen = {};
        Array.prototype.forEach.call(d.querySelectorAll('input[data-cat]'), function (i) { chosen[i.getAttribute('data-cat')] = i.checked; });
        save(chosen, 'custom');
      }
    });
    d.addEventListener('cancel', function (e) { e.preventDefault(); closePrefs(); });
    return d;
  }
  function openPrefs() {
    closePrefs();
    lastFocus = doc.activeElement;
    modalEl = buildPrefs();
    doc.body.appendChild(modalEl);
    if (typeof modalEl.showModal === 'function') modalEl.showModal();
    else {
      modalEl.setAttribute('open', '');
      modalEl.setAttribute('role', 'dialog');
      modalEl.setAttribute('aria-modal', 'true');
      modalEl.style.cssText = 'top:50%;left:50%;transform:translate(-50%,-50%);margin:0';
    }
    var first = modalEl.querySelector('input[data-cat]') || modalEl.querySelector('button');
    if (first) first.focus();
  }
  function closePrefs() {
    if (!modalEl) return;
    if (typeof modalEl.close === 'function' && modalEl.open) modalEl.close();
    modalEl.parentNode.removeChild(modalEl);
    modalEl = null;
    if (lastFocus && lastFocus.focus && doc.contains(lastFocus)) lastFocus.focus();
    lastFocus = null;
  }

  // ---------- init ----------
  function init() {
    state = read();
    gcm('default', allCats(false));
    if (state) gcm('update', currentCats());

    if (!state && cfg.respectGPC && navigator.globalPrivacyControl === true) {
      save(allCats(false), 'gpc');
    } else if (!state) {
      showBanner();
    }
    apply();

    doc.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-consent-open], a[href="#cookie-preferences"]') : null;
      if (!t) return;
      e.preventDefault();
      openPrefs();
    });

    if ('MutationObserver' in window) {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          if (muts[i].addedNodes.length) { apply(); return; }
        }
      }).observe(doc.documentElement, { childList: true, subtree: true });
    }
  }

  window.PlacetConsent = {
    open: openPrefs,
    get: function () { return state ? JSON.parse(JSON.stringify(state)) : null; },
    has: function (cat) { return !!(state && state.cats[cat]); },
    accept: function (cats) { save(merge(currentCats(), cats || allCats(true)), 'api'); },
    reset: function () {
      try { window.localStorage.removeItem(cfg.storageKey); } catch (e) { /* ignore */ }
      doc.cookie = cfg.storageKey + '=; Max-Age=0; Path=/';
      state = null;
      location.reload();
    }
  };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
