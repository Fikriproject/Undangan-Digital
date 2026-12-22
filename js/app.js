/**
 * Main Application Controller — The Wedding of Salsabila & Nana
 * Zero-dependency classic script (compatible with file:// and any static host).
 */
(function () {
  'use strict';

  var CFG = window.WEDDING_CONFIG;
  if (!CFG) return;

  var STORAGE_KEY = 'wedding_salsabila_nana_wishes_v1';
  var TRANSFER_STORAGE_KEY = 'wedding_salsabila_nana_transfers_v1';
  var lightboxIndex = 0;
  var toastTimer = null;
  var countdownTimer = null;
  var envelopeOpened = false;

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function $(id) {
    return document.getElementById(id);
  }

  function getNested(obj, path) {
    var parts = path.split('.');
    var cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null) return '';
      cur = cur[parts[i]];
    }
    return cur == null ? '' : cur;
  }

  function showToast(message) {
    var el = $('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2800);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (_) {
      showToast('Gagal menyalin otomatis. Silakan salin manual.');
    }
    document.body.removeChild(ta);
  }

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatRelativeDate(isoStr) {
    try {
      var d = new Date(isoStr);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch (_) {
      return '';
    }
  }

  function getGuestParam() {
    var params = new URLSearchParams(window.location.search);
    var raw = params.get('to') || params.get('guest') || params.get('nama') || '';
    var cleaned = raw.trim().slice(0, 80);
    return cleaned || CFG.meta.defaultGuestName;
  }

  function getGuestRawParam() {
    var params = new URLSearchParams(window.location.search);
    return (params.get('to') || params.get('guest') || params.get('nama') || '').trim().slice(0, 80);
  }

  /* ------------------------------------------------------------------------
     Google Sheets Integration Helpers (via Google Apps Script Web App)
     ------------------------------------------------------------------------ */
  function getSheetsUrl() {
    var url = CFG.sheets && CFG.sheets.scriptUrl ? String(CFG.sheets.scriptUrl).trim() : '';
    return /^https:\/\/script\.google\.com\//.test(url) ? url : '';
  }

  function fetchWithTimeout(url, options) {
    var timeoutMs = (CFG.sheets && CFG.sheets.timeoutMs) || 12000;
    if (typeof AbortController === 'undefined') {
      return fetch(url, options);
    }
    var controller = new AbortController();
    var timer = setTimeout(function () {
      controller.abort();
    }, timeoutMs);
    var opts = Object.assign({}, options, { signal: controller.signal });
    return fetch(url, opts).finally(function () {
      clearTimeout(timer);
    });
  }

  function postToSheets(payload) {
    var url = getSheetsUrl();
    if (!url) {
      return Promise.resolve({ ok: false, localOnly: true });
    }
    return fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow'
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function fetchWishesFromSheets() {
    var url = getSheetsUrl();
    if (!url) return Promise.resolve(null);
    var sep = url.indexOf('?') === -1 ? '?' : '&';
    return fetchWithTimeout(url + sep + 'action=wishes', {
      method: 'GET',
      redirect: 'follow'
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (data) {
      if (data && data.ok && Array.isArray(data.wishes)) {
        return data.wishes;
      }
      return null;
    });
  }

  function createSvg(pathMarkup, viewBox) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', viewBox || '0 0 24 24');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.6');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = pathMarkup;
    return svg;
  }

  /* ------------------------------------------------------------------------
     Hydrate DOM from WEDDING_CONFIG
     ------------------------------------------------------------------------ */
  function hydrateContent() {
    document.title = CFG.meta.siteTitle;

    // Generic text binding
    var bound = document.querySelectorAll('[data-config]');
    for (var i = 0; i < bound.length; i++) {
      var key = bound[i].getAttribute('data-config');
      var val = getNested(CFG, key);
      if (val) bound[i].textContent = val;
    }

    // Names across envelope, showcase, hero
    var brideShort = CFG.couple.bride.shortName;
    var groomShort = CFG.couple.groom.shortName;
    ['env-bride', 'showcase-bride', 'hero-bride'].forEach(function (id) {
      if ($(id)) $(id).textContent = brideShort;
    });
    ['env-groom', 'showcase-groom', 'hero-groom'].forEach(function (id) {
      if ($(id)) $(id).textContent = groomShort;
    });

    // Cover & closing photos
    if ($('envelope-bg')) $('envelope-bg').style.backgroundImage = "url('" + CFG.images.coverHero + "')";
    if ($('showcase-photo')) $('showcase-photo').src = CFG.images.coverHero;
    if ($('hero-photo')) $('hero-photo').src = CFG.images.coverHero;
    if ($('closing-photo')) $('closing-photo').src = CFG.images.closingHero;

    // Guest personalization
    var guestName = getGuestParam();
    if ($('guest-name')) $('guest-name').textContent = guestName;
    if ($('rsvp-name') && guestName !== CFG.meta.defaultGuestName) {
      $('rsvp-name').value = guestName;
    }
    if ($('transfer-name') && guestName !== CFG.meta.defaultGuestName) {
      $('transfer-name').value = guestName;
    }
    if ($('rsvp-message')) {
      $('rsvp-message').placeholder = 'Tuliskan ucapan & doa terbaik untuk ' + CFG.couple.displayNames + '...';
    }

    // Quote
    if ($('quote-text')) $('quote-text').textContent = CFG.quote.text;
    if ($('quote-source')) $('quote-source').textContent = CFG.quote.source;

    // Bride & Groom details
    var b = CFG.couple.bride;
    var g = CFG.couple.groom;
    if ($('bride-photo')) { $('bride-photo').src = b.photo; $('bride-photo').alt = b.fullName; }
    if ($('bride-full-name')) $('bride-full-name').textContent = b.fullName;
    if ($('bride-order')) $('bride-order').textContent = b.order;
    if ($('bride-father')) $('bride-father').textContent = b.father;
    if ($('bride-mother')) $('bride-mother').textContent = b.mother;
    if ($('bride-bio')) {
      $('bride-bio').textContent = b.bio || '';
      $('bride-bio').style.display = b.bio ? '' : 'none';
    }
    if ($('bride-ig')) {
      if (b.instagram) {
        $('bride-ig').href = b.instagramUrl;
        $('bride-ig').style.display = '';
        if ($('bride-ig-handle')) $('bride-ig-handle').textContent = '@' + b.instagram;
      } else {
        $('bride-ig').style.display = 'none';
      }
    }

    if ($('groom-photo')) { $('groom-photo').src = g.photo; $('groom-photo').alt = g.fullName; }
    if ($('groom-full-name')) $('groom-full-name').textContent = g.fullName;
    if ($('groom-order')) $('groom-order').textContent = g.order;
    if ($('groom-father')) $('groom-father').textContent = g.father;
    if ($('groom-mother')) $('groom-mother').textContent = g.mother;
    if ($('groom-bio')) {
      $('groom-bio').textContent = g.bio || '';
      $('groom-bio').style.display = g.bio ? '' : 'none';
    }
    if ($('groom-ig')) {
      if (g.instagram) {
        $('groom-ig').href = g.instagramUrl;
        $('groom-ig').style.display = '';
        if ($('groom-ig-handle')) $('groom-ig-handle').textContent = '@' + g.instagram;
      } else {
        $('groom-ig').style.display = 'none';
      }
    }

    // Render dynamic sections
    renderStory();
    renderEvents();
    renderDressCode();
    renderStreaming();
    renderGallery();
    renderGifts();
    setupCalendarLinks();
  }

  function renderStory() {
    var container = $('story-timeline');
    if (!container) return;
    container.textContent = '';
    CFG.story.forEach(function (item, idx) {
      var el = document.createElement('article');
      el.className = 'timeline-item reveal reveal-left delay-' + Math.min(idx + 1, 4);

      var dot = document.createElement('span');
      dot.className = 'timeline-dot';
      dot.setAttribute('aria-hidden', 'true');

      var year = document.createElement('p');
      year.className = 'timeline-year';
      year.textContent = item.year;

      var title = document.createElement('h3');
      title.className = 'timeline-title';
      title.textContent = item.title;

      var desc = document.createElement('p');
      desc.className = 'timeline-desc';
      desc.textContent = item.description;

      el.appendChild(dot);
      el.appendChild(year);
      el.appendChild(title);
      el.appendChild(desc);
      container.appendChild(el);
    });
  }

  function renderEvents() {
    var container = $('event-stack');
    if (!container) return;
    container.textContent = '';

    CFG.events.forEach(function (ev, idx) {
      var card = document.createElement('article');
      card.className = 'event-card reveal reveal-up delay-' + Math.min(idx + 1, 2);

      // Subtle diagonal floral corner accents on each event stationery card
      ['floral-tr', 'floral-bl'].forEach(function (posCls) {
        var ns = 'http://www.w3.org/2000/svg';
        var fSvg = document.createElementNS(ns, 'svg');
        fSvg.setAttribute('class', 'floral-ornament floral-sm ' + posCls);
        fSvg.setAttribute('viewBox', '0 0 140 140');
        fSvg.setAttribute('aria-hidden', 'true');
        var useEl = document.createElementNS(ns, 'use');
        useEl.setAttribute('href', '#floral-corner');
        fSvg.appendChild(useEl);
        card.appendChild(fSvg);
      });

      var badge = document.createElement('span');
      badge.className = 'event-badge';
      badge.textContent = ev.badge;

      var title = document.createElement('h3');
      title.className = 'event-title';
      title.textContent = ev.title;

      var subtitle = document.createElement('p');
      subtitle.className = 'event-subtitle';
      subtitle.textContent = ev.subtitle;

      var meta = document.createElement('div');
      meta.className = 'event-meta';

      var dateRow = document.createElement('div');
      dateRow.className = 'event-meta-row';
      dateRow.appendChild(createSvg('<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>'));
      var dateSpan = document.createElement('span');
      dateSpan.textContent = ev.date;
      dateRow.appendChild(dateSpan);

      var timeRow = document.createElement('div');
      timeRow.className = 'event-meta-row';
      timeRow.appendChild(createSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'));
      var timeSpan = document.createElement('span');
      timeSpan.textContent = ev.time;
      timeRow.appendChild(timeSpan);

      meta.appendChild(dateRow);
      meta.appendChild(timeRow);

      var venue = document.createElement('p');
      venue.className = 'event-venue';
      venue.textContent = ev.venue;

      var address = document.createElement('p');
      address.className = 'event-address';
      address.textContent = ev.address;

      var btn = document.createElement('a');
      btn.href = ev.mapsUrl;
      btn.target = '_blank';
      btn.rel = 'noopener noreferrer';
      btn.className = 'btn btn-primary btn-sm';
      btn.appendChild(createSvg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'));
      var btnTxt = document.createElement('span');
      btnTxt.textContent = 'Google Maps';
      btn.appendChild(btnTxt);

      card.appendChild(badge);
      card.appendChild(title);
      card.appendChild(subtitle);
      card.appendChild(meta);
      card.appendChild(venue);
      card.appendChild(address);
      card.appendChild(btn);
      container.appendChild(card);
    });
  }

  function renderDressCode() {
    var dc = CFG.dressCode;
    if ($('dresscode-title')) $('dresscode-title').textContent = dc.title;
    if ($('dresscode-note')) $('dresscode-note').textContent = dc.note;

    var container = $('dresscode-swatches');
    if (!container) return;
    container.textContent = '';

    dc.swatches.forEach(function (sw) {
      var wrap = document.createElement('div');
      wrap.className = 'swatch';

      var dot = document.createElement('span');
      dot.className = 'swatch-dot';
      dot.style.backgroundColor = sw.hex;
      dot.setAttribute('title', sw.name);

      var label = document.createElement('span');
      label.className = 'swatch-name';
      label.textContent = sw.name;

      wrap.appendChild(dot);
      wrap.appendChild(label);
      container.appendChild(wrap);
    });
  }

  function renderStreaming() {
    var sec = $('streaming');
    var st = CFG.streaming;
    if (!st || st.enabled === false) {
      if (sec) sec.style.display = 'none';
      return;
    }
    if (sec) sec.style.display = '';
    if ($('stream-subtitle')) $('stream-subtitle').textContent = st.subtitle;
    if ($('stream-title')) $('stream-title').textContent = st.title;
    if ($('stream-desc')) $('stream-desc').textContent = st.description;
    if ($('stream-meta')) $('stream-meta').textContent = st.platform + ' · ' + st.dateTime;
    if ($('stream-btn')) $('stream-btn').href = st.url;
  }

  function renderGallery() {
    var grid = $('gallery-grid');
    if (!grid) return;
    grid.textContent = '';

    var pairCount = 0;
    CFG.gallery.forEach(function (item, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      var isFull = item.span === 'wide' || item.span === 'featured' || item.span === 'tall';
      var spanClass = item.span === 'wide' ? ' is-wide' :
        item.span === 'featured' ? ' is-featured' :
        item.span === 'tall' ? ' is-tall' : '';
      var revealAnim = isFull ? 'reveal-scale' : ((pairCount++ % 2 === 0) ? 'reveal-left' : 'reveal-right');
      btn.className = 'gallery-item reveal ' + revealAnim + spanClass;
      btn.setAttribute('aria-label', 'View photo: ' + item.caption);

      var img = document.createElement('img');
      img.src = item.src;
      img.alt = item.caption;
      img.loading = 'lazy';
      img.style.objectPosition = item.position || 'center 30%';

      var cap = document.createElement('span');
      cap.className = 'gallery-caption-hover';
      cap.textContent = item.caption;

      btn.appendChild(img);
      btn.appendChild(cap);
      btn.addEventListener('click', function () {
        openLightbox(index);
      });
      grid.appendChild(btn);
    });
  }

  function renderGifts() {
    if ($('gift-title')) $('gift-title').textContent = CFG.gift.title;
    if ($('gift-desc')) $('gift-desc').textContent = CFG.gift.description;

    var inner = $('gift-cards-wrap') || $('gift-panel-inner');
    if (!inner) return;
    inner.textContent = '';

    var methodSelect = $('transfer-method');
    if (methodSelect) {
      methodSelect.textContent = '';
      CFG.gift.accounts.forEach(function (acc) {
        var opt = document.createElement('option');
        opt.value = acc.bank + ' - ' + acc.holder;
        opt.textContent = acc.bank + ' — a/n ' + acc.holder;
        methodSelect.appendChild(opt);
      });
      if (CFG.gift.shipping) {
        var shipOpt = document.createElement('option');
        shipOpt.value = 'Kado Fisik';
        shipOpt.textContent = 'Kado Fisik — ' + CFG.gift.shipping.recipient;
        methodSelect.appendChild(shipOpt);
      }
    }

    CFG.gift.accounts.forEach(function (acc) {
      var card = document.createElement('div');
      card.className = 'bank-card';

      var top = document.createElement('div');
      top.className = 'bank-card-top';

      var bankName = document.createElement('span');
      bankName.className = 'bank-name';
      bankName.textContent = acc.bank;

      var bankAccent = document.createElement('span');
      bankAccent.className = 'bank-accent';
      bankAccent.textContent = acc.accent;

      top.appendChild(bankName);
      top.appendChild(bankAccent);

      var num = document.createElement('p');
      num.className = 'bank-number';
      num.textContent = acc.number;

      var holder = document.createElement('p');
      holder.className = 'bank-holder';
      holder.textContent = 'a/n ' + acc.holder;

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'copy-btn';
      copyBtn.appendChild(createSvg('<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'));
      var copyTxt = document.createElement('span');
      copyTxt.textContent = 'Salin Nomor Rekening';
      copyBtn.appendChild(copyTxt);
      copyBtn.addEventListener('click', function () {
        var cleanNum = acc.number.replace(/\s+/g, '');
        copyText(cleanNum, 'Nomor rekening ' + acc.bank + ' berhasil disalin');
      });

      card.appendChild(top);
      card.appendChild(num);
      card.appendChild(holder);
      card.appendChild(copyBtn);
      inner.appendChild(card);
    });

    if (CFG.gift.shipping) {
      var sh = CFG.gift.shipping;
      var sCard = document.createElement('div');
      sCard.className = 'shipping-card';

      var sTitle = document.createElement('h3');
      sTitle.className = 'shipping-title';
      sTitle.textContent = sh.title;

      var sRec = document.createElement('p');
      sRec.className = 'shipping-recipient';
      sRec.textContent = sh.phone ? (sh.recipient + ' · ' + sh.phone) : sh.recipient;

      var sAddr = document.createElement('p');
      sAddr.className = 'shipping-address';
      sAddr.textContent = sh.address;

      var sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = 'btn btn-outline btn-sm';
      sBtn.appendChild(createSvg('<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'));
      var sBtnTxt = document.createElement('span');
      sBtnTxt.textContent = 'Salin Alamat';
      sBtn.appendChild(sBtnTxt);
      sBtn.addEventListener('click', function () {
        var copyVal = sh.phone ? (sh.recipient + ' (' + sh.phone + ') — ' + sh.address) : (sh.recipient + ' — ' + sh.address);
        copyText(copyVal, 'Alamat pengiriman kado berhasil disalin');
      });

      sCard.appendChild(sTitle);
      sCard.appendChild(sRec);
      sCard.appendChild(sAddr);
      sCard.appendChild(sBtn);
      inner.appendChild(sCard);
    }

    var toggleBtn = $('toggle-gift-btn');
    var panel = $('gift-panel');
    var label = $('toggle-gift-label');
    if (toggleBtn && panel) {
      toggleBtn.addEventListener('click', function () {
        var collapsed = panel.classList.toggle('is-collapsed');
        toggleBtn.setAttribute('aria-expanded', String(!collapsed));
        if (label) label.textContent = collapsed ? 'Tampilkan Amplop Digital' : 'Sembunyikan Amplop Digital';
      });
    }
  }

  /* ------------------------------------------------------------------------
     Envelope Opening Choreography & Music Sync
     ------------------------------------------------------------------------ */
  function setupEnvelope() {
    var overlay = $('envelope-overlay');
    var trigger = $('envelope-trigger');
    var btn = $('open-invitation-btn');
    var musicBtn = $('music-toggle');
    var floatUi = $('floating-ui-layer');

    function openEnvelope() {
      if (envelopeOpened) return;
      envelopeOpened = true;

      // Start music synchronously inside user gesture so browsers allow playback
      if (window.WeddingMusic) {
        window.WeddingMusic.start();
      }

      var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        if (overlay) overlay.classList.add('is-opened');
        document.body.classList.remove('envelope-locked');
        document.body.classList.add('invitation-revealed');
        if (musicBtn) musicBtn.classList.remove('is-hidden');
        if (floatUi) floatUi.classList.remove('is-hidden');
        return;
      }

      // Stage 1: Header/CTA dissolve, wax seal lifts, body settles down
      if (overlay) overlay.classList.add('stage-unseal');

      // Stage 2: Flap hinges open cleanly in 3D above pocket (z=7px)
      setTimeout(function () {
        if (overlay) overlay.classList.add('stage-flap');
      }, 180);

      // Stage 3: Flap drops silently behind card (z=0), letter rises with soft shadow
      setTimeout(function () {
        if (overlay) overlay.classList.add('stage-letter');
      }, 580);

      // Stage 4: Pocket glides down, card blooms, overlay cross-fades into Hero cascade
      setTimeout(function () {
        if (overlay) overlay.classList.add('stage-reveal');
        document.body.classList.remove('envelope-locked');
        document.body.classList.add('invitation-revealed');
      }, 1650);

      setTimeout(function () {
        if (musicBtn) musicBtn.classList.remove('is-hidden');
        if (floatUi) floatUi.classList.remove('is-hidden');
      }, 1900);

      setTimeout(function () {
        if (overlay) overlay.classList.add('is-opened');
      }, 2500);
    }

    if (trigger) {
      trigger.addEventListener('click', openEnvelope);
      trigger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openEnvelope();
        }
      });
    }
    if (btn) {
      btn.addEventListener('click', openEnvelope);
    }

    // Wire Music Toggle Button
    if (musicBtn && window.WeddingMusic) {
      window.WeddingMusic.onChange(function (state) {
        musicBtn.classList.toggle('is-playing', state.playing);
        musicBtn.classList.toggle('is-muted', !state.playing);
        musicBtn.setAttribute('aria-pressed', String(state.playing));
        musicBtn.setAttribute('title', state.playing ? 'Pause ' + state.title : 'Play ' + state.title);
      });

      musicBtn.addEventListener('click', function () {
        window.WeddingMusic.toggle();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Countdown Timer & Calendar Links (.ics + Google Calendar)
     ------------------------------------------------------------------------ */
  function setupCountdown() {
    var target = new Date(CFG.eventDateISO).getTime();
    var grid = $('countdown-grid');
    var passed = $('countdown-passed');

    function tick() {
      var now = Date.now();
      var diff = target - now;

      if (isNaN(target) || diff <= 0) {
        if (grid) grid.style.display = 'none';
        if (passed) passed.style.display = 'block';
        if (countdownTimer) clearInterval(countdownTimer);
        return;
      }

      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      var mins = Math.floor((diff % 3600000) / 60000);
      var secs = Math.floor((diff % 60000) / 1000);

      if ($('cd-days')) $('cd-days').textContent = pad(days);
      if ($('cd-hours')) $('cd-hours').textContent = pad(hours);
      if ($('cd-minutes')) $('cd-minutes').textContent = pad(mins);
      if ($('cd-seconds')) $('cd-seconds').textContent = pad(secs);
    }

    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  function toUtcIcsStamp(isoStr) {
    var d = new Date(isoStr);
    return d.getUTCFullYear() +
      pad(d.getUTCMonth() + 1) +
      pad(d.getUTCDate()) + 'T' +
      pad(d.getUTCHours()) +
      pad(d.getUTCMinutes()) +
      pad(d.getUTCSeconds()) + 'Z';
  }

  function setupCalendarLinks() {
    var startStamp = toUtcIcsStamp(CFG.eventDateISO);
    var endStamp = toUtcIcsStamp(CFG.eventEndISO);
    var cal = CFG.calendar;

    var gcalUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent(cal.title) +
      '&dates=' + startStamp + '/' + endStamp +
      '&details=' + encodeURIComponent(cal.description) +
      '&location=' + encodeURIComponent(cal.location);

    if ($('gcal-btn')) $('gcal-btn').href = gcalUrl;

    var icsBtn = $('ics-btn');
    if (icsBtn) {
      icsBtn.addEventListener('click', function () {
        var ics = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//Salsabila & Nana Wedding//ID',
          'CALSCALE:GREGORIAN',
          'BEGIN:VEVENT',
          'DTSTART:' + startStamp,
          'DTEND:' + endStamp,
          'SUMMARY:' + cal.title,
          'DESCRIPTION:' + cal.description,
          'LOCATION:' + cal.location,
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');

        var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'undangan-salsabila-nana.ics';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        showToast('File kalender (.ics) berhasil diunduh');
      });
    }
  }

  /* ------------------------------------------------------------------------
     Photo Lightbox
     ------------------------------------------------------------------------ */
  function openLightbox(index) {
    if (!CFG.gallery || !CFG.gallery.length) return;
    lightboxIndex = (index + CFG.gallery.length) % CFG.gallery.length;
    updateLightbox();
    var lb = $('lightbox');
    if (lb) lb.classList.add('is-open');
    document.body.classList.add('lightbox-open');
  }

  function closeLightbox() {
    var lb = $('lightbox');
    if (lb) lb.classList.remove('is-open');
    document.body.classList.remove('lightbox-open');
  }

  function updateLightbox() {
    var item = CFG.gallery[lightboxIndex];
    if (!item) return;
    if ($('lightbox-image')) {
      $('lightbox-image').src = item.src;
      $('lightbox-image').alt = item.caption;
    }
    if ($('lightbox-caption')) $('lightbox-caption').textContent = item.caption;
    if ($('lightbox-counter')) $('lightbox-counter').textContent = (lightboxIndex + 1) + ' / ' + CFG.gallery.length;
  }

  function setupLightbox() {
    var lb = $('lightbox');
    if (!lb) return;
    var touchStartX = 0;

    if ($('lightbox-close')) $('lightbox-close').addEventListener('click', closeLightbox);
    if ($('lightbox-prev')) $('lightbox-prev').addEventListener('click', function () { openLightbox(lightboxIndex - 1); });
    if ($('lightbox-next')) $('lightbox-next').addEventListener('click', function () { openLightbox(lightboxIndex + 1); });

    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLightbox();
    });

    lb.addEventListener('touchstart', function (e) {
      if (e.changedTouches && e.changedTouches[0]) {
        touchStartX = e.changedTouches[0].clientX;
      }
    }, { passive: true });

    lb.addEventListener('touchend', function (e) {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) {
        if (dx < 0) openLightbox(lightboxIndex + 1);
        else openLightbox(lightboxIndex - 1);
      }
    }, { passive: true });

    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openLightbox(lightboxIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(lightboxIndex + 1);
    });
  }

  /* ------------------------------------------------------------------------
     RSVP & Wishes Wall (localStorage persistence, XSS-safe DOM creation)
     ------------------------------------------------------------------------ */
  function loadWishes() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {}
    return CFG.initialWishes.slice();
  }

  function saveWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function renderWishes(list, highlightFirst) {
    var container = $('wishes-list');
    if (!container) return;
    container.textContent = '';

    var hadir = 0;
    var berhalangan = 0;
    var ragu = 0;

    list.forEach(function (w, idx) {
      if (w.attendance === 'Hadir') hadir++;
      else if (w.attendance === 'Berhalangan') berhalangan++;
      else ragu++;

      var card = document.createElement('article');
      card.className = 'wish-card' + (highlightFirst && idx === 0 ? ' is-new' : '');

      var header = document.createElement('div');
      header.className = 'wish-header';

      var nameEl = document.createElement('p');
      nameEl.className = 'wish-name';
      nameEl.textContent = w.name;

      var badge = document.createElement('span');
      var cls = w.attendance === 'Hadir' ? 'is-hadir' :
        w.attendance === 'Berhalangan' ? 'is-berhalangan' : 'is-ragu';
      badge.className = 'wish-badge ' + cls;
      badge.textContent = w.attendance;

      header.appendChild(nameEl);
      header.appendChild(badge);

      var msg = document.createElement('p');
      msg.className = 'wish-message';
      msg.textContent = w.message;

      var meta = document.createElement('p');
      meta.className = 'wish-meta';
      var guestInfo = w.attendance === 'Hadir' && w.guests ? ' · ' + w.guests + ' tamu' : '';
      meta.textContent = formatRelativeDate(w.timestamp) + guestInfo;

      card.appendChild(header);
      card.appendChild(msg);
      card.appendChild(meta);
      container.appendChild(card);
    });

    if ($('stat-hadir')) $('stat-hadir').textContent = String(hadir);
    if ($('stat-berhalangan')) $('stat-berhalangan').textContent = String(berhalangan);
    if ($('stat-ragu')) $('stat-ragu').textContent = String(ragu);
  }

  function loadTransfers() {
    try {
      var raw = localStorage.getItem(TRANSFER_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  function saveTransferLocal(entry) {
    try {
      var list = loadTransfers();
      list.unshift(entry);
      localStorage.setItem(TRANSFER_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function setupTransferForm() {
    var form = $('transfer-form');
    var errorEl = $('transfer-error');
    var submitBtn = $('transfer-submit');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = ($('transfer-name').value || '').trim();
      var methodVal = ($('transfer-method').value || '').trim();
      var amountVal = ($('transfer-amount').value || '').trim();
      var noteVal = ($('transfer-note').value || '').trim();

      if (!nameVal || !methodVal) {
        if (errorEl) {
          errorEl.textContent = 'Mohon lengkapi nama pengirim dan tujuan transfer.';
          errorEl.classList.add('is-visible');
        }
        return;
      }

      if (errorEl) errorEl.classList.remove('is-visible');

      var payload = {
        type: 'transfer',
        id: 't-' + Date.now(),
        name: nameVal,
        method: methodVal,
        amount: amountVal,
        note: noteVal,
        timestamp: new Date().toISOString()
      };

      var originalLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Mengirim...';
      }

      postToSheets(payload).then(function (res) {
        saveTransferLocal(payload);
        $('transfer-amount').value = '';
        $('transfer-note').value = '';
        if (res && res.ok) {
          showToast('Terima kasih! Konfirmasi tanda kasih Anda berhasil tercatat.');
        } else if (res && res.localOnly) {
          showToast('Konfirmasi tersimpan lokal (hubungkan URL Google Sheets di config.js).');
        } else {
          showToast('Data tersimpan lokal, namun gagal sinkron ke server.');
        }
      }).catch(function () {
        saveTransferLocal(payload);
        showToast('Koneksi bermasalah. Konfirmasi tersimpan lokal di perangkat ini.');
      }).finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      });
    });
  }

  function setupRsvp() {
    var wishes = loadWishes();
    renderWishes(wishes, false);

    var statusEl = $('wishes-status');
    function setStatus(text) {
      if (!statusEl) return;
      if (text) {
        statusEl.textContent = text;
        statusEl.classList.add('is-visible');
      } else {
        statusEl.textContent = '';
        statusEl.classList.remove('is-visible');
      }
    }

    // Fetch live wishes from Google Sheets when scriptUrl is configured
    if (getSheetsUrl()) {
      setStatus('Memuat ucapan terbaru...');
      fetchWishesFromSheets().then(function (remoteWishes) {
        if (remoteWishes && remoteWishes.length > 0) {
          wishes = remoteWishes;
          saveWishes(wishes);
          renderWishes(wishes, false);
          setStatus('');
        } else if (remoteWishes && remoteWishes.length === 0) {
          setStatus('');
        } else {
          setStatus('');
        }
      }).catch(function () {
        setStatus('');
      });
    }

    var form = $('rsvp-form');
    var attSelect = $('rsvp-attendance');
    var guestsGroup = $('guests-group');
    var errorEl = $('rsvp-error');
    var submitBtn = $('rsvp-submit');

    if (attSelect && guestsGroup) {
      attSelect.addEventListener('change', function () {
        guestsGroup.style.display = attSelect.value === 'Hadir' ? 'block' : 'none';
      });
    }

    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = ($('rsvp-name').value || '').trim();
      var attVal = $('rsvp-attendance').value;
      var guestsVal = attVal === 'Hadir' ? parseInt($('rsvp-guests').value, 10) || 1 : 0;
      var msgVal = ($('rsvp-message').value || '').trim();

      if (!nameVal || !msgVal) {
        if (errorEl) {
          errorEl.textContent = 'Mohon lengkapi nama dan ucapan terbaik Anda.';
          errorEl.classList.add('is-visible');
        }
        return;
      }

      if (errorEl) errorEl.classList.remove('is-visible');

      var newWish = {
        type: 'rsvp',
        id: 'w-' + Date.now(),
        name: nameVal,
        attendance: attVal,
        guests: guestsVal,
        message: msgVal,
        guestParam: getGuestRawParam(),
        timestamp: new Date().toISOString()
      };

      var originalLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Mengirim...';
      }

      postToSheets(newWish).then(function (res) {
        wishes.unshift(newWish);
        saveWishes(wishes);
        renderWishes(wishes, true);

        var listEl = $('wishes-list');
        if (listEl) listEl.scrollTo({ top: 0, behavior: 'smooth' });

        $('rsvp-message').value = '';
        if (res && res.ok) {
          showToast('Terima kasih! Konfirmasi & doa restu Anda sudah tersimpan.');
        } else if (res && res.localOnly) {
          showToast('Tersimpan lokal (hubungkan URL Google Sheets di config.js).');
        } else {
          showToast('Ucapan tersimpan lokal, namun gagal sinkron ke server.');
        }
      }).catch(function () {
        wishes.unshift(newWish);
        saveWishes(wishes);
        renderWishes(wishes, true);
        $('rsvp-message').value = '';
        showToast('Koneksi bermasalah. Ucapan tersimpan lokal di perangkat ini.');
      }).finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal & Active Bottom Nav Tracking
     ------------------------------------------------------------------------ */
  function setupObservers() {
    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var revealObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            revealObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

      reveals.forEach(function (el) { revealObs.observe(el); });

      // Active navigation pill tracking with smooth-click flicker suppression
      var navItems = document.querySelectorAll('.floating-nav .nav-item');
      var navMap = {};
      var navClickLockUntil = 0;
      navItems.forEach(function (item) {
        var secKey = item.getAttribute('data-section');
        navMap[secKey] = item;
        item.addEventListener('click', function () {
          navClickLockUntil = Date.now() + 700;
          navItems.forEach(function (n) { n.classList.remove('is-active'); });
          item.classList.add('is-active');
        });
      });

      var trackedIds = ['home', 'couple', 'event', 'gallery', 'rsvp'];
      var sectionObs = new IntersectionObserver(function (entries) {
        if (Date.now() < navClickLockUntil) return;
        entries.forEach(function (entry) {
          if (entry.isIntersecting && navMap[entry.target.id]) {
            navItems.forEach(function (n) { n.classList.remove('is-active'); });
            navMap[entry.target.id].classList.add('is-active');
          }
        });
      }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

      trackedIds.forEach(function (id) {
        var sec = $(id);
        if (sec) sectionObs.observe(sec);
      });
    } else {
      reveals.forEach(function (el) { el.classList.add('reveal-visible'); });
    }
  }

  /* ------------------------------------------------------------------------
     Silky 60fps Scroll Effects: Progress Bar, Hero & Closing Parallax, Nav Depth
     ------------------------------------------------------------------------ */
  function setupScrollEffects() {
    var progressBar = $('scroll-progress');
    var heroSection = $('home');
    var heroMedia = $('hero-media-parallax');
    var heroContent = $('hero-content-parallax');
    var closingSection = $('closing');
    var closingPhoto = $('closing-photo');
    var floatingNav = document.querySelector('.floating-nav');
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ticking = false;

    function update() {
      ticking = false;
      var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var ratio = Math.max(0, Math.min(1, scrollY / maxScroll));

      if (progressBar) {
        progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }

      if (floatingNav) {
        floatingNav.classList.toggle('is-scrolled', scrollY > 120);
      }

      if (prefersReduced) return;

      // Hero subtle depth parallax & content gentle fade
      if (heroSection) {
        var heroH = heroSection.offsetHeight || window.innerHeight;
        if (scrollY <= heroH + 60) {
          var p = Math.min(1, scrollY / heroH);
          if (heroMedia) {
            heroMedia.style.transform = 'translate3d(0, ' + (scrollY * 0.16).toFixed(1) + 'px, 0)';
          }
          if (heroContent) {
            heroContent.style.transform = 'translate3d(0, ' + (-scrollY * 0.08).toFixed(1) + 'px, 0)';
            heroContent.style.opacity = String(Math.max(0.25, 1 - p * 0.85).toFixed(3));
          }
        }
      }

      // Closing banner subtle photographic parallax
      if (closingSection && closingPhoto) {
        var rect = closingSection.getBoundingClientRect();
        var vh = window.innerHeight;
        if (rect.top < vh && rect.bottom > 0) {
          var norm = (rect.top + rect.height * 0.5 - vh * 0.5) / (vh + rect.height);
          var shift = Math.max(-24, Math.min(24, norm * 48));
          closingPhoto.style.transform = 'translate3d(0, ' + shift.toFixed(1) + 'px, 0)';
        }
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------------
     Subtle Ambient Floating Champagne Dust Canvas
     ------------------------------------------------------------------------ */
  function setupAmbientParticles() {
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    var canvas = $('ambient-particles');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var particles = [];
    var rafId = null;
    var w = 0;
    var h = 0;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    function initParticles() {
      particles = [];
      var count = w < 640 ? 18 : 30;
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.1 + Math.random() * 2.2,
          vy: 0.14 + Math.random() * 0.24,
          vx: (Math.random() - 0.5) * 0.18,
          alpha: 0.18 + Math.random() * 0.32,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.phase += 0.012;
        p.y -= p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.14;

        if (p.y < -8) {
          p.y = h + 8;
          p.x = Math.random() * w;
        }
        if (p.x < -8) p.x = w + 8;
        if (p.x > w + 8) p.x = -8;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(202, 173, 118, ' + p.alpha.toFixed(2) + ')';
        ctx.fill();
      }
      rafId = requestAnimationFrame(frame);
    }

    function startLoop() {
      if (!rafId) rafId = requestAnimationFrame(frame);
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    resize();
    initParticles();
    startLoop();

    window.addEventListener('resize', function () {
      resize();
      initParticles();
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopLoop();
      else startLoop();
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    hydrateContent();
    setupEnvelope();
    setupCountdown();
    setupLightbox();
    setupTransferForm();
    setupRsvp();
    setupObservers();
    setupScrollEffects();
    setupAmbientParticles();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
