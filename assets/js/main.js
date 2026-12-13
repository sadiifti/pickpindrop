/* =========================================================
   PickPinDrop — main.js (vanilla, no dependencies)
   ---------------------------------------------------------
   1. Affiliate config (edit your tracking IDs here)
   2. Mobile navigation
   3. Site search (header) + index-page filtering
   4. Pinterest "Save" buttons
   5. Reading progress, sticky CTA, reveal-on-scroll
   6. Misc (year, share, affiliate click events)
   ========================================================= */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  /* -------------------------------------------------------
   * 1. AFFILIATE CONFIG
   * Every affiliate link already has a working href in the
   * HTML (so links work even without JS). On load, links are
   * normalised with the IDs below — change them in ONE place.
   * ----------------------------------------------------- */
  var CONFIG = {
    amazonTag: 'pickpindrop-20',       // Amazon Associates tracking ID
    temuParams: '',                    // e.g. '_x_ads_channel=...&refer_page_name=...' from your Temu affiliate dashboard
    siteUrl: 'https://pickpindrop.com',
    pinterest: 'https://www.pinterest.com/pickpindrop'
  };

  var ROOT = document.body.getAttribute('data-root') || '';

  function normaliseAffiliateLinks() {
    var hasTemu = Boolean(CONFIG.temuParams && CONFIG.temuParams.trim());

    document.querySelectorAll('[data-cta-grid]').forEach(function (grid) {
      grid.classList.toggle('sm:grid-cols-2', hasTemu);
    });

    document.querySelectorAll('a[data-aff]').forEach(function (a) {
      var type = a.getAttribute('data-aff');
      if (type === 'temu') {
        a.classList.toggle('hidden', !hasTemu);
      }

      try {
        var url = new URL(a.href);
        if (type === 'amazon' && CONFIG.amazonTag) {
          url.searchParams.set('tag', CONFIG.amazonTag);
        }
        if (type === 'temu' && hasTemu) {
          new URLSearchParams(CONFIG.temuParams).forEach(function (v, k) { url.searchParams.set(k, v); });
        }
        a.href = url.toString();
      } catch (e) { /* leave href untouched */ }

      // Enforce FTC/Amazon-friendly link attributes
      a.setAttribute('rel', 'sponsored nofollow noopener noreferrer');
      a.setAttribute('target', '_blank');

      a.addEventListener('click', function () {
        var detail = {
          event: 'affiliate_click',
          merchant: a.getAttribute('data-aff'),
          product: a.getAttribute('data-product') || '',
          page: location.pathname
        };
        if (window.dataLayer) window.dataLayer.push(detail);
        if (typeof window.gtag === 'function') window.gtag('event', 'affiliate_click', detail);
      });
    });
  }

  /* -------------------------------------------------------
   * 2. MOBILE NAV
   * ----------------------------------------------------- */
  function initMobileNav() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var panel = document.getElementById('mobile-menu');
    if (!toggle || !panel) return;
    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('hidden', !open);
      document.body.classList.toggle('overflow-hidden', open);
    }
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    panel.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  /* -------------------------------------------------------
   * 3. SEARCH
   * Small static index — add a line here when you publish a
   * new article or product so it appears in header search.
   * u = path relative to site root.
   * ----------------------------------------------------- */
  var INDEX = [
    // Articles
    { t: '5 Genius Kitchen Space-Savers Under $30 That Actually Work', c: 'Kitchen', type: 'Guide', u: 'articles/kitchen-finds.html', k: 'kitchen cabinet storage small apartment budget organizers' },
    { t: 'The Minimalist Desk Setup: 6 Upgrades for Maximum Productivity', c: 'Workspace', type: 'Guide', u: 'articles/desk-setup.html', k: 'desk office wfh home office cable clutter productivity setup' },
    { t: 'Under-Sink & Small Closet Mastery: 5 Multi-Tier Organizers', c: 'Organization', type: 'Guide', u: 'articles/closet-organization.html', k: 'closet under sink bathroom cabinet storage bins baskets' },
    // Kitchen products
    { t: 'Expandable 2-Tier Cabinet Shelf Riser', c: 'Kitchen', type: 'Product', u: 'articles/kitchen-finds.html#pick-1', k: 'shelf riser cabinet plates mugs stackable' },
    { t: 'Under-Shelf Hanging Storage Basket (Set of 2)', c: 'Kitchen', type: 'Product', u: 'articles/kitchen-finds.html#pick-2', k: 'basket wire wrap foil pantry vertical' },
    { t: 'Magnetic Fridge Spice Rack', c: 'Kitchen', type: 'Product', u: 'articles/kitchen-finds.html#pick-3', k: 'spice magnetic fridge rack jars' },
    { t: 'Roll-Up Over-the-Sink Dish Drying Rack', c: 'Kitchen', type: 'Product', u: 'articles/kitchen-finds.html#pick-4', k: 'dish drying rack sink roll up silicone' },
    { t: 'Expandable Pot Lid & Pan Organizer', c: 'Kitchen', type: 'Product', u: 'articles/kitchen-finds.html#pick-5', k: 'pot lid pan organizer rack cookware' },
    // Desk products
    { t: 'Under-Desk Cable Management Tray', c: 'Workspace', type: 'Product', u: 'articles/desk-setup.html#pick-1', k: 'cable tray wire management power strip' },
    { t: 'Solid Wood Monitor Riser with Storage', c: 'Workspace', type: 'Product', u: 'articles/desk-setup.html#pick-2', k: 'monitor stand riser ergonomic wood' },
    { t: 'Felt & Vegan Leather Desk Pad', c: 'Workspace', type: 'Product', u: 'articles/desk-setup.html#pick-3', k: 'desk mat pad felt leather mouse' },
    { t: 'Monitor Light Bar with Auto-Dimming', c: 'Workspace', type: 'Product', u: 'articles/desk-setup.html#pick-4', k: 'light bar lamp smart lighting screen glare' },
    { t: 'Cable Clips & Reusable Velcro Ties Kit', c: 'Workspace', type: 'Product', u: 'articles/desk-setup.html#pick-5', k: 'cable clips ties velcro cords' },
    { t: 'Stick-On Under-Desk Pull-Out Drawer', c: 'Workspace', type: 'Product', u: 'articles/desk-setup.html#pick-6', k: 'drawer hidden storage under desk' },
    // Organization products
    { t: 'Two-Tier Sliding Under-Sink Organizer', c: 'Organization', type: 'Product', u: 'articles/closet-organization.html#pick-1', k: 'under sink sliding drawer two tier bathroom' },
    { t: 'Clear Acrylic Pull-Out Bins with Handles', c: 'Organization', type: 'Product', u: 'articles/closet-organization.html#pick-2', k: 'acrylic clear bins slide out stackable' },
    { t: 'Expandable Tension Shelf System', c: 'Organization', type: 'Product', u: 'articles/closet-organization.html#pick-3', k: 'tension rod shelf closet no drill renter' },
    { t: 'Stackable Woven Storage Baskets with Lids', c: 'Organization', type: 'Product', u: 'articles/closet-organization.html#pick-4', k: 'woven basket stackable lid closet linen' },
    { t: 'Over-the-Door Clear Pocket Organizer', c: 'Organization', type: 'Product', u: 'articles/closet-organization.html#pick-5', k: 'over door pocket hanging organizer' }
  ];

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; });
  }
  function highlight(text, q) {
    var safe = escapeHtml(text);
    if (!q) return safe;
    var re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
    return safe.replace(re, '<mark>$1</mark>');
  }
  function searchIndex(q) {
    q = q.trim().toLowerCase();
    if (q.length < 2) return [];
    var terms = q.split(/\s+/);
    return INDEX.map(function (item) {
      var hay = (item.t + ' ' + item.c + ' ' + item.k).toLowerCase();
      var score = 0;
      terms.forEach(function (term) {
        if (item.t.toLowerCase().indexOf(term) > -1) score += 3;
        else if (hay.indexOf(term) > -1) score += 1;
        else score -= 10;
      });
      if (item.type === 'Guide') score += .5;
      return { item: item, score: score };
    }).filter(function (r) { return r.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 7)
      .map(function (r) { return r.item; });
  }

  function initSearch() {
    document.querySelectorAll('[data-search]').forEach(function (form) {
      var input = form.querySelector('input[type="search"]');
      var box = form.querySelector('[data-search-results]');
      if (!input || !box) return;
      var active = -1;

      function render() {
        var q = input.value;
        var results = searchIndex(q);
        active = -1;
        if (q.trim().length < 2) { box.classList.add('hidden'); input.setAttribute('aria-expanded', 'false'); return; }
        if (!results.length) {
          box.innerHTML = '<p class="px-4 py-5 text-sm text-ink-soft">No finds for “' + escapeHtml(q) + '” yet. Try <em>kitchen</em>, <em>desk</em> or <em>closet</em>.</p>';
        } else {
          box.innerHTML = results.map(function (r, i) {
            return '<a role="option" id="sr-' + i + '" href="' + ROOT + r.u + '" class="flex items-start gap-3 px-4 py-3 text-sm">' +
              '<span class="mt-0.5 shrink-0 rounded-full ' + (r.type === 'Guide' ? 'bg-sage-light text-sage-dark' : 'bg-linen text-ink-soft') + ' px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">' + r.type + '</span>' +
              '<span><span class="block font-semibold text-ink">' + highlight(r.t, q.trim()) + '</span><span class="text-xs text-ink-muted">' + r.c + '</span></span></a>';
          }).join('');
        }
        box.classList.remove('hidden');
        input.setAttribute('aria-expanded', 'true');
      }

      input.addEventListener('input', render);
      input.addEventListener('focus', render);
      input.addEventListener('keydown', function (e) {
        var items = box.querySelectorAll('a');
        if (!items.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
          items.forEach(function (el, i) { el.setAttribute('aria-selected', String(i === active)); });
          input.setAttribute('aria-activedescendant', items[active].id);
        } else if (e.key === 'Escape') {
          box.classList.add('hidden');
        }
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var items = box.querySelectorAll('a');
        var target = items[active > -1 ? active : 0];
        if (target) location.href = target.href;
      });
      document.addEventListener('click', function (e) { if (!form.contains(e.target)) box.classList.add('hidden'); });
    });
  }

  /* Index page: category chip filtering of cards */
  function initChipFilter() {
    var chips = document.querySelectorAll('[data-filter]');
    var cards = document.querySelectorAll('[data-category]');
    if (!chips.length || !cards.length) return;
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.getAttribute('data-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        cards.forEach(function (card) {
          var show = f === 'all' || card.getAttribute('data-category').split(' ').indexOf(f) > -1;
          card.classList.toggle('hidden', !show);
        });
      });
    });
  }

  /* -------------------------------------------------------
   * 4. PINTEREST SAVE BUTTONS
   * <button class="pin-btn" data-pin-desc="..." data-pin-media="path/to/img.jpg" data-pin-anchor="pick-1">
   * ----------------------------------------------------- */
  function initPinButtons() {
    document.querySelectorAll('.pin-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var anchor = btn.getAttribute('data-pin-anchor');
        var pageUrl = CONFIG.siteUrl + location.pathname.replace(/index\.html$/, '') + (anchor ? '#' + anchor : '');
        var media = btn.getAttribute('data-pin-media') || '';
        if (media && !/^https?:/.test(media)) media = CONFIG.siteUrl + '/' + media.replace(/^(\.\.\/)+|^\//, '');
        var desc = btn.getAttribute('data-pin-desc') || document.title;
        var share = 'https://www.pinterest.com/pin/create/button/?url=' + encodeURIComponent(pageUrl) +
          '&media=' + encodeURIComponent(media) + '&description=' + encodeURIComponent(desc + ' | PickPinDrop');
        window.open(share, 'pin', 'width=760,height=640,noopener');
      });
    });
  }

  /* -------------------------------------------------------
   * 5. READING PROGRESS, STICKY CTA, REVEAL
   * ----------------------------------------------------- */
  function initArticleUX() {
    var bar = document.querySelector('.read-progress');
    var article = document.querySelector('[data-article-body]');
    var sticky = document.querySelector('.sticky-cta');
    var startEl = document.querySelector('[data-sticky-start]');
    if (!bar && !sticky) return;
    var ticking = false;
    function update() {
      ticking = false;
      if (bar && article) {
        var rect = article.getBoundingClientRect();
        var total = rect.height - window.innerHeight;
        var p = Math.min(1, Math.max(0, -rect.top / (total > 0 ? total : 1)));
        bar.style.transform = 'scaleX(' + p + ')';
      }
      if (sticky && startEl) {
        var past = startEl.getBoundingClientRect().bottom < 0;
        var nearEnd = article ? article.getBoundingClientRect().bottom < window.innerHeight : false;
        sticky.classList.toggle('is-visible', past && !nearEnd);
      }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-visible'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* -------------------------------------------------------
   * 6. LEGAL MODALS & MISC
   * ----------------------------------------------------- */
  var LEGAL_CONTENT = {
    disclosure: {
      title: 'Affiliate Disclosure & Editorial Policy',
      body: '<p class="font-medium text-ink"><strong>Disclosure:</strong> PickPinDrop is reader-supported. As an Amazon Associate I earn from qualifying purchases. We may also participate in other affiliate programs (such as Temu) and earn commissions at no extra cost to you.</p>' +
        '<p class="mt-3">Every product featured on PickPinDrop is independently researched and evaluated for durability, spatial efficiency, and aesthetic appeal by our editorial team. Compensation from affiliate partners never dictates which products we recommend or how we rate them.</p>' +
        '<p class="mt-3">Prices, availability, and ratings are subject to change at any time on the merchant platform (Amazon.com, Temu.com, etc.). Always click through to the merchant to verify current live pricing.</p>'
    },
    privacy: {
      title: 'Privacy Policy',
      body: '<p><strong>Effective Date:</strong> January 1, 2026</p>' +
        '<p class="mt-3">PickPinDrop ("we", "our", "us") respects your privacy. This static website does not require user accounts or collect personal information directly unless you voluntarily email us at <a href="mailto:contact@pickpindrop.com" class="underline">contact@pickpindrop.com</a>.</p>' +
        '<p class="mt-3"><strong>Affiliate Links & Third-Party Cookies:</strong> When you click on an outbound merchant link (such as Amazon or Temu), the destination merchant may place a tracking cookie on your browser to attribute qualifying purchases to our affiliate account in compliance with the Amazon Services LLC Associates Program and partner terms.</p>' +
        '<p class="mt-3"><strong>Analytics:</strong> We may use privacy-friendly, aggregated analytics to understand which curations and guides are most helpful to readers.</p>'
    },
    terms: {
      title: 'Terms of Service',
      body: '<p><strong>Effective Date:</strong> January 1, 2026</p>' +
        '<p class="mt-3">By accessing PickPinDrop (pickpindrop.com), you agree to these Terms of Service. All content on this site is provided for informational and editorial purposes only.</p>' +
        '<p class="mt-3"><strong>External Merchants:</strong> PickPinDrop does not manufacture, warehouse, or ship products directly. All transactions, warranties, returns, and customer support inquiries are handled by the respective third-party retailer (e.g., Amazon or Temu).</p>' +
        '<p class="mt-3"><strong>Intellectual Property:</strong> Original text, curations, and site design are property of PickPinDrop. Product trademarks belong to their respective owners.</p>'
    }
  };

  function initLegalModals() {
    var dialog = document.createElement('dialog');
    dialog.id = 'legal-dialog';
    dialog.className = 'w-[92vw] max-w-xl rounded-2xl border border-linen-dark bg-cream p-0 text-ink shadow-lift backdrop:bg-ink/50 backdrop:backdrop-blur-sm';
    dialog.innerHTML =
      '<div class="flex items-center justify-between border-b border-linen-dark px-6 py-4">' +
        '<h3 id="legal-dialog-title" class="font-serif text-xl font-semibold text-ink"></h3>' +
        '<button type="button" data-close-modal class="rounded-full p-1.5 text-ink-soft hover:bg-linen hover:text-ink" aria-label="Close dialog">' +
          '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18L18 6M6 6l12 12"/></svg>' +
        '</button>' +
      '</div>' +
      '<div id="legal-dialog-body" class="space-y-3 px-6 py-5 text-sm leading-relaxed text-ink-soft"></div>' +
      '<div class="flex justify-end border-t border-linen-dark bg-linen/50 px-6 py-3">' +
        '<button type="button" data-close-modal class="rounded-lg bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-slate-900">Close</button>' +
      '</div>';
    document.body.appendChild(dialog);

    var titleEl = dialog.querySelector('#legal-dialog-title');
    var bodyEl = dialog.querySelector('#legal-dialog-body');

    document.querySelectorAll('[data-modal]').forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        var key = trigger.getAttribute('data-modal');
        var item = LEGAL_CONTENT[key];
        if (!item || typeof dialog.showModal !== 'function') return;
        e.preventDefault();
        titleEl.textContent = item.title;
        bodyEl.innerHTML = item.body;
        dialog.showModal();
      });
    });

    dialog.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () { dialog.close(); });
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
  }

  function initMisc() {
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

    document.querySelectorAll('[data-share]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var data = { title: document.title, url: location.href };
        if (navigator.share) { navigator.share(data).catch(function () {}); return; }
        if (navigator.clipboard) {
          navigator.clipboard.writeText(location.href).then(function () {
            var original = btn.innerHTML;
            btn.textContent = 'Link copied ✓';
            setTimeout(function () { btn.innerHTML = original; }, 1800);
          });
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    normaliseAffiliateLinks();
    initMobileNav();
    initSearch();
    initChipFilter();
    initPinButtons();
    initArticleUX();
    initReveal();
    initLegalModals();
    initMisc();
  });
})();

