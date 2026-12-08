/* Cookie consent for salesclub.yourbestnextmove.com (Dec 2026).
   Google Analytics, Microsoft Clarity, the Meta pixel and HubSpot tracking only load
   after the visitor clicks Accept. The choice is kept in this browser for 6 months.
   "Cookie settings" in the footer (or any element with data-cookie-settings) reopens the banner.
   Pages can queue tracking that needs consent with: ybnmOnConsent(function(){ ... }); */
(function () {
  var KEY = 'ybnm_cookie_choice';
  var MAX_AGE = 182 * 24 * 60 * 60 * 1000;
  var PRIVACY = 'https://yourbestnextmove.com/privacy-notice?hsLang=en';
  var loaded = false;
  var queue = [];

  function readChoice() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      if (v && (v.c === 'accept' || v.c === 'reject') && Date.now() - v.t < MAX_AGE) return v.c;
    } catch (e) {}
    return null;
  }
  function saveChoice(c) {
    try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
  }

  function loadTracking() {
    if (loaded) return;
    loaded = true;
    // Google Analytics (GA4)
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=G-9JCJRYR4SM';
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', 'G-9JCJRYR4SM');
    // Microsoft Clarity
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', 'umbx0mwser');
    // Meta pixel
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
      n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', '4412278872343109');
    window.fbq('track', 'PageView');
    // HubSpot tracking
    var h = document.createElement('script');
    h.id = 'hs-script-loader'; h.async = true; h.defer = true;
    h.src = 'https://js-eu1.hs-scripts.com/49549208.js';
    document.head.appendChild(h);
    // Anything a page queued for after consent
    while (queue.length) { try { queue.shift()(); } catch (e) {} }
  }

  // Remove tracking cookies already set on this site, if someone switches to Reject
  function clearTrackingCookies() {
    var names = document.cookie.split(';').map(function (c) { return c.split('=')[0].trim(); });
    var host = location.hostname;
    var domains = ['', host, '.' + host, '.yourbestnextmove.com'];
    names.forEach(function (n) {
      if (/^(_ga|_gid|_gcl|_fbp|_fbc|_clck|_clsk|__hstc|__hssc|__hssrc|hubspotutk)/.test(n)) {
        domains.forEach(function (d) {
          document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  window.ybnmOnConsent = function (fn) {
    if (loaded) { try { fn(); } catch (e) {} } else { queue.push(fn); }
  };

  var banner;
  function addStyles() {
    if (document.getElementById('ybnm-consent-style')) return;
    var css =
      '.ybnm-consent{position:fixed;left:20px;bottom:20px;z-index:1100;max-width:360px;' +
      'background:#24263f;color:#f7f7f7;border:1px solid rgba(247,247,247,.18);border-radius:12px;padding:18px 20px;' +
      'box-shadow:0 10px 30px rgba(0,0,0,.25);font-family:inherit;font-size:14px;line-height:1.5;}' +
      '.ybnm-consent p{margin:0 0 14px;color:#f7f7f7;}' +
      '.ybnm-consent a{color:#f7f7f7;text-decoration:underline;}' +
      '.ybnm-consent__btns{display:flex;gap:10px;}' +
      '.ybnm-consent__btn{flex:1;font:inherit;font-weight:700;font-size:14px;padding:10px 12px;border-radius:6px;' +
      'cursor:pointer;border:1px solid #f7f7f7;background:transparent;color:#f7f7f7;}' +
      '.ybnm-consent__btn:hover,.ybnm-consent__btn:focus-visible{background:#f7f7f7;color:#24263f;outline:none;}' +
      '@media (max-width:600px){.ybnm-consent{left:12px;right:12px;bottom:12px;max-width:none;padding:14px 16px;font-size:13px;}' +
      '.ybnm-consent p{margin-bottom:12px;}}';
    var s = document.createElement('style');
    s.id = 'ybnm-consent-style';
    s.textContent = css;
    document.head.appendChild(s);
  }

  function showBanner() {
    if (banner) { banner.style.display = ''; return; }
    addStyles();
    banner = document.createElement('div');
    banner.className = 'ybnm-consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie choice');
    banner.innerHTML =
      '<p>We’d like to use cookies to see how people use this page and to measure our ads. ' +
      '<a href="' + PRIVACY + '" target="_blank" rel="noopener noreferrer">Privacy notice</a></p>' +
      '<div class="ybnm-consent__btns">' +
      '<button type="button" class="ybnm-consent__btn" data-choice="reject">Reject</button>' +
      '<button type="button" class="ybnm-consent__btn" data-choice="accept">Accept</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var c = e.target && e.target.getAttribute && e.target.getAttribute('data-choice');
      if (!c) return;
      saveChoice(c);
      banner.style.display = 'none';
      if (c === 'accept') loadTracking(); else clearTrackingCookies();
      // Tell the cookie-free ad counter (page.js) which button was pressed. No ID or cookie involved.
      try { document.dispatchEvent(new CustomEvent('ybnm-consent', { detail: c })); } catch (err) {}
    });
    document.body.appendChild(banner);
  }

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  var choice = readChoice();
  if (choice === 'accept') loadTracking();

  onReady(function () {
    if (!readChoice()) showBanner();
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest && e.target.closest('[data-cookie-settings]');
      if (!t) return;
      e.preventDefault();
      showBanner();
    });
  });
})();
