/* Quote calculator widget. No libraries and no tracking. Nothing is sent anywhere unless you set bookingUrl.
   Add <quote-calculator></quote-calculator> to a page, then load this file.
   Change prices in DEFAULTS below, or put a JSON settings block inside the tag (see README.md). */
(function () {
  'use strict';

  var DEFAULTS = {
    title: 'Get an instant quote',
    currency: 'USD',
    locale: 'en-US',
    accent: '#0b6e4f',
    email: '',            // add an address to show an "Email this quote" button
    showBooking: true,    // false hides the "Book this quote" button
    bookingUrl: '',       // where booking requests are sent; blank keeps the form in demo mode
    shareLinks: true,     // keeps the choices in the page address and shows "Share link"
    promos: [{ code: 'FIRST15', label: 'First-time promo', amount: 15 }], // money off the first visit; [] hides promo codes
    promoHint: 'FIRST15', // code offered as a clickable hint; blank hides it
    basePrice: 60,        // charged on every visit
    note: 'Estimate only. The final price is confirmed before any work starts.',
    counters: [
      { id: 'bedrooms', label: 'Bedrooms', short: 'bed', price: 18, min: 0, max: 8, start: 2 },
      { id: 'bathrooms', label: 'Bathrooms', short: 'bath', price: 25, min: 1, max: 6, start: 1 }
    ],
    services: [
      { id: 'standard', label: 'Standard clean', hint: 'Regular upkeep', multiplier: 1, icon: 'sparkles',
        includes: ['Dust and wipe all surfaces', 'Vacuum and mop floors', 'Clean kitchen counters and sink', 'Clean toilets, showers and basins'] },
      { id: 'deep', label: 'Deep clean', hint: 'Top to bottom', multiplier: 1.5, icon: 'droplet',
        includes: ['Everything in a standard clean', 'Scrub tile, grout and limescale', 'Wipe baseboards, doors and switches', 'Dust vents, blinds and light fittings'] },
      { id: 'moving', label: 'Moving clean', hint: 'Empty home', multiplier: 1.8, icon: 'box',
        includes: ['Everything in a deep clean', 'Inside empty cabinets and drawers', 'Inside empty closets and shelves', 'Spot-clean marks on walls'] }
    ],
    schedules: [
      { id: 'once', label: 'One time', discount: 0 },
      { id: 'monthly', label: 'Monthly', discount: 0.10 },
      { id: 'biweekly', label: 'Every 2 weeks', discount: 0.15 },
      { id: 'weekly', label: 'Weekly', discount: 0.20, tag: 'Best value' }
    ],
    extras: [
      { id: 'oven', label: 'Inside oven', price: 30, icon: 'oven' },
      { id: 'fridge', label: 'Inside fridge', price: 25, icon: 'fridge' },
      { id: 'windows', label: 'Inside windows', price: 40, icon: 'window' },
      { id: 'laundry', label: 'Laundry load', price: 20, icon: 'laundry' }
    ]
  };

  var ICONS = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    broom: 'M15 3l-4 8M7.5 10.5l8 4L13 21H4c2-2.5 3-6 3.5-10.5zM8.5 21l1.5-3.5',
    calendar: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4',
    plus: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 8v8M8 12h8',
    receipt: 'M5 3v18l2.3-1.5L9.7 21l2.3-1.5 2.3 1.5 2.4-1.5L19 21V3zM9 8h6M9 12h6',
    sparkles: 'M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8zM19 16v4M17 18h4',
    droplet: 'M12 3s6.5 6.5 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 9.5 12 3 12 3zM9 14.5a3 3 0 0 0 3 3',
    box: 'M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9',
    oven: 'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM4 8.5h16M8 12.5h8V17H8zM8 5.8h.01M12 5.8h.01M16 5.8h.01',
    fridge: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM6 10h12M9 5.5v1.5M9 13v4',
    window: 'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM12 3v18M4 12h16',
    laundry: 'M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM16.5 13.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0zM8 5.5h.01M11 5.5h.01',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    close: 'M6 6l12 12M18 6L6 18'
  };

  // Pure sums, kept apart from the screen so they are easy to check.
  function calculate(cfg, state) {
    var rooms = cfg.counters.reduce(function (sum, c) { return sum + c.price * state.counts[c.id]; }, 0);
    var service = cfg.services.find(function (s) { return s.id === state.service; });
    var schedule = cfg.schedules.find(function (s) { return s.id === state.schedule; });
    var cleaning = Math.round((cfg.basePrice + rooms) * service.multiplier);
    var discount = Math.round(cleaning * schedule.discount);
    var extras = cfg.extras.filter(function (e) { return state.extras.indexOf(e.id) !== -1; });
    var extrasTotal = extras.reduce(function (sum, e) { return sum + e.price; }, 0);
    var regular = cleaning - discount + extrasTotal;
    var promo = cfg.promos.find(function (p) { return p.code === state.promo; });
    var promoOff = promo ? Math.min(promo.amount, regular) : 0;
    return { service: service, schedule: schedule, cleaning: cleaning, discount: discount, extras: extras, regular: regular, promo: promo, promoOff: promoOff, total: regular - promoOff,
      firstOnly: promoOff > 0 && schedule.discount > 0 };
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function icon(name) {
    if (!Object.prototype.hasOwnProperty.call(ICONS, name)) return '';
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
  }

  function check(color) {
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='${encodeURIComponent(color)}' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 12.5l4 4 8-8.5'/%3E%3C/svg%3E")`;
  }

  // Works out readable text colours for any #rrggbb brand colour, including very light ones.
  function palette(accent) {
    var hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(accent);
    if (!hex) return { on: '#ffffff', ink: accent };
    var full = hex[1].length === 3 ? hex[1].replace(/./g, '$&$&') : hex[1];
    var rgb = [0, 2, 4].map(function (i) { return parseInt(full.slice(i, i + 2), 16); });
    var light = function (c) {
      var v = c.map(function (n) { n /= 255; return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4); });
      return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] + 0.05;
    };
    var on = 1.05 / light(rgb) >= light(rgb) / light([22, 36, 31]) ? '#ffffff' : '#16241f';
    while (1.05 / light(rgb) < 5.5) rgb = rgb.map(function (n) { return n * 0.94; });
    return { on: on, ink: `rgb(${rgb.map(Math.round).join(' ')})` };
  }

  var CSS = `
    :host { display: block; container-type: inline-size; color: #16241f; line-height: 1.45; }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    .icon { flex: none; width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
    .card { display: grid; background: #fff; border: 1px solid rgba(15, 76, 54, .08); border-radius: 20px;
      box-shadow: 0 1px 2px rgba(15, 50, 36, .05), 0 8px 20px -6px rgba(15, 50, 36, .08), 0 32px 64px -20px rgba(15, 50, 36, .18); }
    .form { padding: 24px 20px; display: grid; gap: 24px; min-width: 0; }
    h2 { margin: 0; font-size: 1.5rem; line-height: 1.2; letter-spacing: -.015em; text-wrap: balance; }
    fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
    legend { display: flex; align-items: center; gap: 8px; padding: 0; margin-bottom: 10px; font-weight: 650; }
    legend .icon, .receipt-head .icon { width: 18px; height: 18px; color: var(--ink); }
    button { font: inherit; cursor: pointer; }
    button:focus-visible, a:focus-visible, input:focus-visible, .option:has(input:focus-visible) { outline: 3px solid color-mix(in srgb, var(--accent) 45%, #fff); outline-offset: 2px; }

    .counters { display: grid; gap: 10px; }
    .counter { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .stepper { display: flex; align-items: center; }
    .stepper output { width: 44px; text-align: center; font-weight: 650; font-variant-numeric: tabular-nums; }
    .stepper button { width: 44px; height: 44px; border-radius: 50%; border: 1px solid #c4d0ca; background: #fff; color: inherit; font-size: 1.3rem; line-height: 1;
      box-shadow: 0 1px 2px rgba(15, 50, 36, .1); transition: transform .12s, background-color .15s, border-color .15s, box-shadow .15s; }
    .stepper button:active:not(:disabled) { transform: scale(.91); box-shadow: none; background: var(--tint); border-color: var(--accent); }
    .stepper button:disabled { opacity: .4; cursor: default; box-shadow: none; }

    .options { display: grid; gap: 10px; grid-template-columns: 1fr 1fr; }
    .options.one { grid-template-columns: 1fr; }
    .option { position: relative; display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 9px 14px; border: 1px solid #d3ddd8; border-radius: 12px; background: #fff; cursor: pointer;
      transition: transform .18s, border-color .18s, background-color .18s, box-shadow .18s; }
    .option input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    .option .icon { color: #587067; transition: color .18s; }
    .words { flex: 1; display: flex; align-items: center; justify-content: space-between; gap: 6px 10px; min-width: 0; }
    .option small { color: #52645c; font-size: .85rem; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .option .pill { padding: 2px 9px; border-radius: 99px; background: color-mix(in srgb, var(--accent) 9%, #fff); color: var(--ink); font-size: .77rem; font-weight: 600; }
    .tag { position: absolute; top: -9px; left: 12px; padding: 1px 8px; border-radius: 99px; background: #f3dfa9; color: #594108; font-size: .69rem; font-weight: 650; line-height: 1.45; }
    .option::after { content: ''; position: absolute; top: -7px; right: -7px; width: 20px; height: 20px; border-radius: 50%; border: 2px solid #fff; background: var(--accent) var(--check) center / 12px no-repeat; opacity: 0; transform: scale(.5); transition: transform .18s, opacity .18s; }
    .option:has(input:checked) { border-color: var(--accent); background: var(--tint); box-shadow: inset 0 0 0 1px var(--accent); }
    .option:has(input:checked)::after { opacity: 1; transform: none; }
    .option:has(input:checked) .icon { color: var(--ink); }
    @media (hover: hover) {
      .option:hover { transform: translateY(-1px); border-color: color-mix(in srgb, var(--accent) 55%, #fff); }
      .option:hover:not(:has(input:checked)) { box-shadow: 0 5px 12px -5px rgba(15, 50, 36, .22); }
      .stepper button:hover:not(:disabled) { background: var(--tint); border-color: var(--accent); }
      .action:hover { filter: brightness(1.1); }
      .action.second:hover { filter: none; background: #fff; }
    }

    .bar { position: sticky; bottom: 0; z-index: 2; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 10px 20px max(10px, env(safe-area-inset-bottom)); background: var(--accent); color: var(--on); box-shadow: 0 -8px 20px -8px rgba(15, 50, 36, .35); }
    .bar span { display: grid; font-weight: 650; line-height: 1.3; }
    .bar small { font-size: .82rem; font-weight: 400; }
    .bar b { font-size: 1.6rem; line-height: 1.1; font-variant-numeric: tabular-nums; }

    .quote { padding: 24px 20px; background: #f6f9f7; border-radius: 0 0 19px 19px; min-width: 0; }
    .receipt-head { display: flex; align-items: center; justify-content: space-between; min-height: 28px; margin-bottom: 12px; }
    h3 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 1rem; }
    .save { padding: 3px 10px; border-radius: 99px; background: color-mix(in srgb, var(--accent) 14%, #fff); color: var(--ink); font-size: .82rem; font-weight: 650; font-variant-numeric: tabular-nums; }
    dl { margin: 0; }
    dl div { display: flex; justify-content: space-between; gap: 16px; padding: 5px 0; }
    .lines div + div { border-top: 1px dashed #d3ddd8; }
    dd { margin: 0; text-align: right; font-variant-numeric: tabular-nums; }
    .lines dd { white-space: nowrap; }
    .less { color: var(--ink); }
    details { border-top: 1px dashed #d3ddd8; font-size: .92rem; }
    summary { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 36px; color: var(--ink); font-weight: 600; cursor: pointer; list-style: none; border-radius: 6px; }
    summary::-webkit-details-marker { display: none; }
    summary::after { content: ''; flex: none; width: 7px; height: 7px; margin: -4px 4px 0 0; border: solid currentColor; border-width: 0 2px 2px 0; transform: rotate(45deg); transition: transform .18s; }
    details[open] > summary::after { transform: translateY(4px) rotate(225deg); }
    summary:hover { text-decoration: underline; text-underline-offset: 3px; }
    summary:focus-visible { outline: 3px solid color-mix(in srgb, var(--accent) 45%, #fff); }
    .included ul { display: grid; gap: 4px; margin: 0 0 12px; padding: 0; list-style: none; }
    .included li { position: relative; padding-left: 24px; }
    .included li .icon { position: absolute; left: 0; top: 3px; width: 16px; height: 16px; stroke-width: 2.6; color: var(--ink); }
    .promo form { grid-template-columns: 1fr auto; gap: 8px; margin: 2px 0 12px; }
    .promo input { width: 100%; min-width: 0; height: 44px; padding: 0 12px; border: 1px solid #a9b8b1; border-radius: 10px; background: #fff; color: inherit; font: inherit; font-size: 1rem; text-transform: uppercase; }
    .promo input::placeholder { text-transform: none; color: #5d6f67; }
    .small { min-height: 44px; padding: 0 16px; border: 1px solid #b9c8c0; border-radius: 10px; background: #fff; color: var(--ink); font-weight: 650; }
    .small:hover { background: var(--tint); }
    .link { min-height: 28px; padding: 2px 0; border: 0; background: none; color: var(--ink); font-weight: 600; text-align: left; text-decoration: underline; text-underline-offset: 3px; }
    .promo .problem, .promo .link { grid-column: 1 / -1; justify-self: start; }
    .applied { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 36px; border-top: 1px dashed #d3ddd8; font-size: .92rem; }
    .then { margin: 4px 0 0; text-align: right; font-size: .9rem; color: #52645c; font-variant-numeric: tabular-nums; }
    .pair { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; }
    .total { margin-top: 4px; padding-top: 14px; border-top: 2px solid #16241f; display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-weight: 650; }
    .total b { font-size: 2.6rem; line-height: 1; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
    .spoken { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .actions { display: grid; gap: 8px; margin-top: 16px; }
    .action { display: block; width: 100%; min-height: 48px; padding: 11px; border: 1px solid var(--accent); border-radius: 12px; background: var(--accent); color: var(--on); font-weight: 650; text-align: center; text-decoration: none; transition: transform .12s, filter .15s, background-color .15s; }
    .action:active { transform: scale(.985); }
    .action:disabled { opacity: .6; cursor: default; }
    .action.second { background: transparent; border-color: #b9c8c0; color: var(--ink); }
    .note { margin: 12px 0 0; font-size: .85rem; color: #52645c; }

    dialog { width: min(460px, calc(100vw - 24px)); max-height: calc(100dvh - 24px); padding: 0; border: 0; border-radius: 20px; color: inherit; background: #fff; overflow: auto; box-shadow: 0 32px 80px -16px rgba(10, 35, 25, .5); }
    dialog::backdrop { background: rgba(16, 36, 28, .5); backdrop-filter: blur(3px); }
    dialog[open] { animation: rise .2s ease-out; }
    @keyframes rise { from { opacity: 0; transform: translateY(10px); } }
    .sheet { padding: 24px; }
    .sheet-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px; }
    .close { display: grid; place-items: center; width: 44px; height: 44px; margin: -8px -10px -8px 0; border: 0; border-radius: 50%; background: transparent; color: inherit; }
    .picked { padding: 7px 14px; border-radius: 12px; background: #f6f9f7; font-size: .95rem; }
    .picked div { padding: 4px 0; }
    .picked dt { color: #52645c; }
    .picked .sum { font-weight: 650; }
    .picked .sum dt { color: inherit; }
    form { display: grid; gap: 12px; margin-top: 16px; }
    .field { display: grid; gap: 4px; font-weight: 600; font-size: .92rem; }
    .field input { width: 100%; min-width: 0; height: 46px; padding: 0 12px; border: 1px solid #a9b8b1; border-radius: 10px; background: #fff; color: inherit; font: inherit; font-size: 1rem; font-weight: 400; }
    .problem { margin: 0; color: #a12318; font-size: .92rem; }
    .sheet .note { margin: 0; text-align: center; }
    .done { text-align: center; }
    .done .tick { display: grid; place-items: center; width: 60px; height: 60px; margin: 4px auto 14px; border-radius: 50%; background: var(--accent); color: var(--on); }
    .done .tick .icon { width: 32px; height: 32px; stroke-width: 2.4; }
    .done h2 { outline: 0; overflow-wrap: anywhere; }
    .done p { margin: 8px 0 18px; overflow-wrap: anywhere; }
    .done .picked { text-align: left; margin-bottom: 16px; }
    .done .note { margin-bottom: 16px; }

    @container (max-width: 480px) {
      .form { padding: 22px 14px; }
      .quote { padding: 20px 16px 22px; }
      .bar { padding-inline: 16px; }
      .stack .words { flex-direction: column; align-items: flex-start; justify-content: center; }
      .stack .option { padding: 11px 12px; }
      .stack .option:has(.icon) { flex-wrap: wrap; gap: 5px 8px; padding: 14px 12px 10px; }
      .stack .option:has(.icon) .words { display: contents; }
      .stack .option:has(.icon) small { order: 1; margin-left: auto; }
      .stack .option:has(.icon) .label { order: 2; flex-basis: 100%; }
      .stack .option { font-size: .95rem; }
      .stack .words { gap: 3px; }
    }
    @container (max-width: 345px) { .stack .option:has(.icon) { padding-inline: 8px; } .stack .label { font-size: .88rem; } .one .option { padding-inline: 10px; gap: 8px; } .one .option small { font-size: .78rem; } }
    @container (min-width: 820px) {
      .card { grid-template-columns: 1.45fr 1fr; }
      .form { padding: 22px 28px; gap: 16px; }
      .counters { grid-template-columns: 1fr 1fr; column-gap: 32px; }
      .options.three { grid-template-columns: repeat(3, 1fr); }
      .options.three .option { flex-direction: column; align-items: flex-start; justify-content: center; gap: 4px; padding-inline: 12px; }
      .options.three .words { flex: none; flex-direction: column; align-items: flex-start; gap: 0; }
      .quote { padding: 22px 28px; border-radius: 0 19px 19px 0; }
      .summary { position: sticky; top: 28px; }
      .bar { display: none; }
    }
    @container (min-width: 960px) {
      .options.three .option { flex-direction: row; align-items: center; justify-content: flex-start; gap: 9px; }
    }
    @media (prefers-reduced-motion: reduce) { *, *::after { transition: none !important; animation: none !important; } }`;

  class QuoteCalculator extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      // Wait for the page so the settings block inside the tag can be read.
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => this.start(), { once: true });
      else this.start();
    }

    start() {
      if (this.shadowRoot) return;
      var custom = {};
      var block = this.querySelector('script[type="application/json"]');
      if (block) {
        try { custom = JSON.parse(block.textContent); }
        catch (err) { console.error('Quote calculator: the settings block is not valid JSON, so the default prices are shown.', err); }
      }
      this.cfg = Object.assign({}, DEFAULTS, custom);
      var cfg = this.cfg;
      this.state = this.clean(cfg.shareLinks ? this.fromAddress() : {});
      var root = this.attachShadow({ mode: 'open' });
      root.addEventListener('change', (event) => { if (event.target.closest('.form')) this.read(); });
      root.addEventListener('click', (event) => this.click(event));
      root.addEventListener('submit', (event) => {
        event.preventDefault();
        if (event.target.closest('.promo')) this.applyPromo(event.target.elements.code.value);
        else this.book(event.target);
      });
      this.render();
    }

    render() {
      var cfg = this.cfg;
      this.money = new Intl.NumberFormat(cfg.locale, { style: 'currency', currency: cfg.currency, maximumFractionDigits: 0 });
      this.shadowRoot.innerHTML = this.template();
      this.paint();
      this.update();
    }

    paint() {
      var accent = this.cfg.accent, colours = palette(accent), style = this.shadowRoot.querySelector('.wrap').style;
      style.setProperty('--accent', accent);
      style.setProperty('--on', colours.on);
      style.setProperty('--ink', colours.ink);
      style.setProperty('--check', check(colours.on));
      style.setProperty('--tint', accent === DEFAULTS.accent ? '#f1f8f4' : 'color-mix(in srgb, var(--accent) 6%, #fff)');
    }

    // Changes settings on a running calculator and keeps the visitor's choices.
    // Example: document.querySelector('quote-calculator').configure({ accent: '#0b5c8f', currency: 'GBP' })
    configure(changes) {
      Object.assign(this.cfg, changes);
      if (Object.keys(changes).every((key) => key === 'accent')) return this.paint();
      this.state = this.clean(this.state);
      this.render();
    }

    // Keeps only choices that exist and are in range, so an edited or outdated link cannot break the price.
    clean(raw) {
      var cfg = this.cfg, counts = raw.counts || {};
      var known = (items, id) => (items.find((item) => item.id === id) || items[0]).id;
      var state = { counts: {}, service: known(cfg.services, raw.service), schedule: known(cfg.schedules, raw.schedule),
        extras: cfg.extras.map((e) => e.id).filter((id) => (raw.extras || []).includes(id)),
        promo: cfg.promos.some((p) => p.code === raw.promo) ? raw.promo : null };
      cfg.counters.forEach((c) => {
        var value = counts[c.id];
        state.counts[c.id] = Number.isInteger(value) ? Math.min(c.max, Math.max(c.min, value)) : c.start;
      });
      return state;
    }

    fromAddress() {
      var query = new URLSearchParams(location.search), counts = {};
      this.cfg.counters.forEach((c) => { if (/^\d{1,4}$/.test(query.get(c.id) || '')) counts[c.id] = Number(query.get(c.id)); });
      return { counts: counts, service: query.get('service'), schedule: query.get('schedule'), extras: (query.get('extras') || '').split(','), promo: query.get('promo') };
    }

    // The page address with the current choices added. Anything else in the address is kept.
    link() {
      var url = new URL(location.href), state = this.state;
      var values = Object.assign({}, state.counts, { service: state.service, schedule: state.schedule, extras: state.extras.join(','), promo: state.promo });
      Object.keys(values).forEach((key) => {
        if (values[key] === null || values[key] === '') url.searchParams.delete(key);
        else url.searchParams.set(key, values[key]);
      });
      return url.href.replace(/%2C/gi, ',');
    }

    changed() {
      this.update();
      if (!this.cfg.shareLinks) return;
      // Some browsers refuse this for files opened from disk. The calculator still works without it.
      try { history.replaceState(history.state, '', this.link()); } catch (err) { /* address stays as it was */ }
    }

    template() {
      var cfg = this.cfg, money = this.money, state = this.state;
      var option = (type, name, item, detail, checked) =>
        `<label class="option"><input type="${type}" name="${name}" value="${esc(item.id)}"${checked ? ' checked' : ''}>${icon(item.icon)}<span class="words"><span class="label">${esc(item.label)}</span>${detail}</span>${item.tag ? `<span class="tag">${esc(item.tag)}</span>` : ''}</label>`;
      var small = (text, cls) => text ? `<small${cls ? ` class="${cls}"` : ''}>${esc(text)}</small>` : '';
      return `<style>${CSS}</style><div class="wrap">
        <div class="card">
          <div class="form">
            <h2>${esc(cfg.title)}</h2>
            <fieldset><legend>${icon('home')}Your home</legend><div class="counters">${cfg.counters.map((c) => `
              <div class="counter"><span>${esc(c.label)}</span><div class="stepper">
                <button type="button" data-count="${esc(c.id)}" data-step="-1" aria-label="Fewer ${esc(c.label.toLowerCase())}">&minus;</button>
                <output data-value="${esc(c.id)}" aria-label="${esc(c.label)}"></output>
                <button type="button" data-count="${esc(c.id)}" data-step="1" aria-label="More ${esc(c.label.toLowerCase())}">+</button>
              </div></div>`).join('')}</div></fieldset>
            <fieldset><legend>${icon('broom')}Type of clean</legend><div class="options one three">${cfg.services.map((s) => option('radio', 'service', s, small(s.hint), s.id === state.service)).join('')}</div></fieldset>
            <fieldset><legend>${icon('calendar')}How often</legend><div class="options stack">${cfg.schedules.map((s) => option('radio', 'schedule', s, small(s.discount ? `${Math.round(s.discount * 100)}% off` : '', 'pill'), s.id === state.schedule)).join('')}</div></fieldset>
            <fieldset><legend>${icon('plus')}Extras</legend><div class="options stack">${cfg.extras.map((e) => option('checkbox', 'extras', e, small('+' + money.format(e.price)), state.extras.includes(e.id))).join('')}</div></fieldset>
          </div>
          <div class="bar" aria-hidden="true"><span>Your quote<small data-rooms></small></span><b data-total></b></div>
          <div class="quote"><div class="summary">
            <div class="receipt-head"><h3>${icon('receipt')}Your quote</h3><span class="save" data-save hidden></span></div>
            <dl class="lines" data-lines></dl>
            <details class="included" data-included><summary></summary><ul></ul></details>
            ${cfg.promos.length ? `<details class="promo" data-promo><summary>Add promo code</summary><form>
              <input name="code" aria-label="Promo code" placeholder="Enter code" autocomplete="off" autocapitalize="characters" maxlength="40">
              <button class="small">Apply</button>
              <p class="problem" role="alert" data-wrong hidden>That code isn't valid.</p>
              ${cfg.promoHint ? `<button type="button" class="link" data-hint>Try ${esc(cfg.promoHint)}</button>` : ''}
            </form></details>
            <div class="applied" data-applied hidden><span></span><button type="button" class="link" data-remove>Remove</button></div>` : ''}
            <div class="total"><span data-total-label></span><b data-total aria-hidden="true"></b><span class="spoken" role="status" data-spoken></span></div>
            <p class="then" data-then hidden></p>
            <div class="actions">
              ${cfg.showBooking ? '<button type="button" class="action" data-book>Book this quote</button>' : ''}
              ${cfg.email ? `<a class="action${cfg.showBooking ? ' second' : ''}" data-email>Email this quote</a>` : ''}
              <div class="pair">
                <button type="button" class="action${cfg.showBooking || cfg.email ? ' second' : ''}" data-copy>Copy quote</button>
                ${cfg.shareLinks ? '<button type="button" class="action second" data-share>Share link</button>' : ''}
              </div>
            </div>
            <p class="note">${esc(cfg.note)}</p>
          </div></div>
        </div>
        ${cfg.showBooking ? this.dialogTemplate() : ''}
      </div>`;
    }

    dialogTemplate() {
      var demo = !this.cfg.bookingUrl;
      return `<dialog aria-labelledby="booking-title"><div class="sheet">
        <div data-ask>
          <div class="sheet-head"><h2 id="booking-title">Book this quote</h2><button type="button" class="close" data-close aria-label="Close">${icon('close')}</button></div>
          <dl class="picked" data-picked></dl>
          <form>
            <label class="field">Name<input name="name" autocomplete="name" maxlength="100" required></label>
            <label class="field">Email<input name="email" type="email" autocomplete="email" maxlength="200" required></label>
            <label class="field">Preferred date<input name="date" type="date" required></label>
            <p class="problem" role="alert" data-problem hidden></p>
            <button class="action" data-send>Request booking</button>
            ${demo ? '<p class="note">Demo form. Nothing you type is sent or saved.</p>' : ''}
          </form>
        </div>
        <div class="done" data-done hidden>
          <div class="tick">${icon('check')}</div>
          <h2 tabindex="-1" data-thanks></h2>
          <p data-next></p>
          <dl class="picked" data-picked></dl>
          ${demo ? '<p class="note">This was a demo, so no booking was made and nothing was sent.</p>' : ''}
          <button type="button" class="action" data-close>Done</button>
        </div>
      </div></dialog>`;
    }

    read() {
      var root = this.shadowRoot;
      this.state.service = root.querySelector('[name=service]:checked').value;
      this.state.schedule = root.querySelector('[name=schedule]:checked').value;
      this.state.extras = Array.from(root.querySelectorAll('[name=extras]:checked'), (box) => box.value);
      this.changed();
    }

    click(event) {
      var target = event.target, step = target.closest('[data-count]');
      if (step) {
        var counter = this.cfg.counters.find((c) => c.id === step.dataset.count);
        var next = this.state.counts[counter.id] + Number(step.dataset.step);
        this.state.counts[counter.id] = Math.min(counter.max, Math.max(counter.min, next));
        this.changed();
      } else if (target.closest('[data-copy]')) this.copy(target.closest('[data-copy]'), this.text(), 'Copied');
      else if (target.closest('[data-share]')) this.copy(target.closest('[data-share]'), this.link(), 'Link copied');
      else if (target.closest('[data-hint]')) this.applyPromo(this.cfg.promoHint);
      else if (target.closest('[data-remove]')) this.removePromo();
      else if (target.closest('[data-book]')) this.openBooking();
      else if (target.closest('[data-close]') || target.localName === 'dialog') this.shadowRoot.querySelector('dialog').close();
    }

    applyPromo(typed) {
      var root = this.shadowRoot, code = typed.trim().toUpperCase(), promo = this.cfg.promos.find((p) => p.code.toUpperCase() === code);
      root.querySelector('[data-wrong]').hidden = !!promo;
      if (!promo) return root.querySelector('[name=code]').focus();
      this.state.promo = promo.code;
      this.changed();
      root.querySelector('[data-remove]').focus();
    }

    removePromo() {
      var box = this.shadowRoot.querySelector('[data-promo]');
      this.state.promo = null;
      this.changed();
      box.querySelector('form').reset();
      box.open = false;
      box.querySelector('summary').focus();
    }

    totalRows(result) {
      if (!result.firstOnly) return [['Total per visit', this.money.format(result.total)]];
      return [['First visit total', this.money.format(result.total)], ['Later visits', this.money.format(result.regular)]];
    }

    rooms() {
      return this.cfg.counters.map((c) => `${this.state.counts[c.id]} ${c.short || c.label.toLowerCase()}`).join(', ');
    }

    lines(result) {
      var rows = [[`${result.service.label} (${this.rooms()})`, this.money.format(result.cleaning)]];
      if (result.discount) rows.push([`${result.schedule.label} discount`, '−' + this.money.format(result.discount), 'less']);
      result.extras.forEach((e) => rows.push([e.label, this.money.format(e.price)]));
      if (result.promoOff) rows.push([result.promo.label, '−' + this.money.format(result.promoOff), 'less']);
      return rows;
    }

    text() {
      var result = calculate(this.cfg, this.state);
      return [`How often: ${result.schedule.label}`, '']
        .concat(this.lines(result).concat(this.totalRows(result)).map((row) => `${row[0]}: ${row[1]}`), '', this.cfg.note).join('\n');
    }

    update() {
      var root = this.shadowRoot, result = calculate(this.cfg, this.state);
      this.cfg.counters.forEach((c) => {
        var value = this.state.counts[c.id];
        root.querySelector(`[data-value="${c.id}"]`).textContent = value;
        root.querySelector(`[data-count="${c.id}"][data-step="-1"]`).disabled = value <= c.min;
        root.querySelector(`[data-count="${c.id}"][data-step="1"]`).disabled = value >= c.max;
      });
      root.querySelector('[data-lines]').innerHTML = this.lines(result).map((row) => `<div class="${row[2] || ''}"><dt>${esc(row[0])}</dt><dd>${esc(row[1])}</dd></div>`).join('');
      root.querySelector('[data-rooms]').textContent = this.rooms();
      var save = root.querySelector('[data-save]');
      save.hidden = !(result.discount + result.promoOff);
      save.textContent = `Save ${this.money.format(result.discount + result.promoOff)}`;
      this.showDetails(result);
      root.querySelector('[data-spoken]').textContent = this.money.format(result.total);
      this.showTotal(result.total);
      var email = root.querySelector('[data-email]');
      if (email) email.href = `mailto:${this.cfg.email}?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(this.text())}`;
    }

    showDetails(result) {
      var root = this.shadowRoot, included = root.querySelector('[data-included]'), items = result.service.includes || [];
      included.hidden = !items.length;
      included.querySelector('summary').textContent = `What's included in ${result.service.label}`;
      included.querySelector('ul').innerHTML = items.map((item) => `<li>${icon('check')}${esc(item)}</li>`).join('');
      if (this.cfg.promos.length) {
        root.querySelector('[data-promo]').hidden = !!result.promo;
        root.querySelector('[data-applied]').hidden = !result.promo;
        root.querySelector('[data-applied] span').textContent = result.promo ? `Code ${result.promo.code} applied` : '';
      }
      var then = root.querySelector('[data-then]');
      root.querySelector('[data-total-label]').textContent = this.totalRows(result)[0][0];
      then.hidden = !result.firstOnly;
      then.textContent = `Then ${this.money.format(result.regular)} per visit`;
    }

    // Counts smoothly from the old total to the new one. The timer guarantees it always lands on the exact price.
    showTotal(total) {
      var boxes = this.shadowRoot.querySelectorAll('[data-total]');
      var show = (value) => { this.shown = value; boxes.forEach((el) => { el.textContent = this.money.format(value); }); };
      cancelAnimationFrame(this.frame);
      clearTimeout(this.landing);
      var from = this.shown, began = performance.now(), length = 250;
      if (from === undefined || from === total || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return show(total);
      var tick = (now) => {
        var part = Math.min(1, Math.max(0, (now - began) / length));
        show(part === 1 ? total : Math.round(from + (total - from) * (1 - Math.pow(1 - part, 3))));
        if (part < 1) this.frame = requestAnimationFrame(tick);
      };
      this.frame = requestAnimationFrame(tick);
      this.landing = setTimeout(() => { cancelAnimationFrame(this.frame); show(total); }, length + 80);
    }

    openBooking() {
      var root = this.shadowRoot, result = calculate(this.cfg, this.state), now = new Date();
      var rows = [['Home', this.rooms()], ['Type of clean', result.service.label], ['How often', result.schedule.label],
        ['Extras', result.extras.map((e) => e.label).join(', ') || 'None']]
        .concat(result.promo ? [['Promo code', result.promo.code]] : [], this.totalRows(result));
      root.querySelectorAll('[data-picked]').forEach((el) => { el.innerHTML = rows.map((row) => `<div${/total/i.test(row[0]) ? ' class="sum"' : ''}><dt>${esc(row[0])}</dt><dd>${esc(row[1])}</dd></div>`).join(''); });
      root.querySelector('[name=date]').min = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
      root.querySelector('[data-ask]').hidden = false;
      root.querySelector('[data-done]').hidden = true;
      root.querySelector('[data-problem]').hidden = true;
      root.querySelector('dialog').showModal();
      root.querySelector('[name=name]').focus();
    }

    async book(form) {
      var root = this.shadowRoot, send = root.querySelector('[data-send]'), problem = root.querySelector('[data-problem]');
      var name = form.elements.name.value.trim(), email = form.elements.email.value.trim(), date = form.elements.date.value;
      problem.hidden = true;
      if (!name) { problem.textContent = 'Please enter your name.'; problem.hidden = false; form.elements.name.focus(); return; }
      if (this.cfg.bookingUrl) {
        send.disabled = true; send.textContent = 'Sending…';
        try {
          var result = calculate(this.cfg, this.state);
          var reply = await fetch(this.cfg.bookingUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ name: name, email: email, date: date, rooms: this.rooms(), service: result.service.label, schedule: result.schedule.label,
              extras: result.extras.map((e) => e.label), promo: result.promo ? result.promo.code : null, total: result.total, laterVisits: result.regular, currency: this.cfg.currency, quote: this.text() })
          });
          if (!reply.ok) throw new Error('The booking address answered ' + reply.status);
        } catch (err) {
          console.error('Quote calculator: the booking request was not sent.', err);
          problem.textContent = 'Your request was not sent. Please try again.'; problem.hidden = false;
          return;
        } finally { send.disabled = false; send.textContent = 'Request booking'; }
      }
      var day = new Date(date + 'T12:00').toLocaleDateString(this.cfg.locale, { weekday: 'long', month: 'long', day: 'numeric' });
      root.querySelector('[data-thanks]').textContent = `Thanks, ${name}`;
      root.querySelector('[data-next]').textContent = `We'll email ${email} to confirm ${day}.`;
      form.reset();
      root.querySelector('[data-ask]').hidden = true;
      root.querySelector('[data-done]').hidden = false;
      root.querySelector('[data-thanks]').focus();
    }

    async copy(button, text, label) {
      var before = button.dataset.label || (button.dataset.label = button.textContent);
      try { await navigator.clipboard.writeText(text); }
      catch (err) {
        // Older browsers and pages without https.
        var box = document.createElement('textarea');
        box.value = text; box.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(box); box.select();
        if (!document.execCommand('copy')) label = 'Copying was blocked';
        box.remove();
      }
      button.textContent = label;
      clearTimeout(button.timer);
      button.timer = setTimeout(() => { button.textContent = before; }, 2000);
    }
  }

  if (!customElements.get('quote-calculator')) customElements.define('quote-calculator', QuoteCalculator);
})();
