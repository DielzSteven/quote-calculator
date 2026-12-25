/* Quote calculator widget. No libraries, no tracking, nothing is sent anywhere.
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
    basePrice: 60,        // charged on every visit
    note: 'Estimate only. The final price is confirmed before any work starts.',
    counters: [
      { id: 'bedrooms', label: 'Bedrooms', short: 'bed', price: 18, min: 0, max: 8, start: 2 },
      { id: 'bathrooms', label: 'Bathrooms', short: 'bath', price: 25, min: 1, max: 6, start: 1 }
    ],
    services: [
      { id: 'standard', label: 'Standard clean', hint: 'Regular upkeep', multiplier: 1 },
      { id: 'deep', label: 'Deep clean', hint: 'Top to bottom', multiplier: 1.5 },
      { id: 'moving', label: 'Moving clean', hint: 'Empty home', multiplier: 1.8 }
    ],
    schedules: [
      { id: 'once', label: 'One time', discount: 0 },
      { id: 'monthly', label: 'Monthly', discount: 0.10 },
      { id: 'biweekly', label: 'Every 2 weeks', discount: 0.15 },
      { id: 'weekly', label: 'Weekly', discount: 0.20 }
    ],
    extras: [
      { id: 'oven', label: 'Inside oven', price: 30 },
      { id: 'fridge', label: 'Inside fridge', price: 25 },
      { id: 'windows', label: 'Inside windows', price: 40 },
      { id: 'laundry', label: 'Laundry load', price: 20 }
    ]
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
    return { service: service, schedule: schedule, cleaning: cleaning, discount: discount, extras: extras, total: cleaning - discount + extrasTotal };
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  var CSS = `
    :host { display: block; container-type: inline-size; color: #16241f; line-height: 1.45; }
    * { box-sizing: border-box; }
    .card { display: grid; background: #fff; border: 1px solid #d5ded9; border-radius: 14px; }
    .form { padding: 24px 20px; display: grid; gap: 24px; min-width: 0; }
    h2 { margin: 0; font-size: 1.5rem; line-height: 1.2; text-wrap: balance; }
    fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
    legend { padding: 0; margin-bottom: 10px; font-weight: 650; }
    .counters { display: grid; gap: 10px; }
    .counter { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .stepper { display: flex; align-items: center; }
    .stepper output { width: 44px; text-align: center; font-weight: 650; font-variant-numeric: tabular-nums; }
    button { font: inherit; cursor: pointer; }
    .stepper button { width: 44px; height: 44px; border-radius: 50%; border: 1px solid #a9b8b1; background: #fff; color: inherit; font-size: 1.3rem; line-height: 1; }
    .stepper button:disabled { opacity: .35; cursor: default; }
    .options { display: grid; gap: 8px; grid-template-columns: 1fr 1fr; }
    .options.one { grid-template-columns: 1fr; }
    .option { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 48px; padding: 10px 14px; border: 1px solid #c4d0ca; border-radius: 10px; cursor: pointer; }
    .option input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    .option small { color: #52645c; font-size: .85rem; white-space: nowrap; }
    .option:has(input:checked) { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); background: color-mix(in srgb, var(--accent) 8%, #fff); }
    .option:has(input:focus-visible), button:focus-visible, a:focus-visible { outline: 3px solid color-mix(in srgb, var(--accent) 45%, #fff); outline-offset: 2px; }
    .bar { position: sticky; bottom: 0; display: flex; justify-content: space-between; align-items: baseline; padding: 12px 20px; background: var(--accent); color: #fff; font-weight: 650; }
    .bar b { font-size: 1.35rem; font-variant-numeric: tabular-nums; }
    .quote { padding: 24px 20px; background: #f1f5f3; border-radius: 0 0 14px 14px; min-width: 0; }
    .quote h3 { display: none; margin: 0 0 14px; font-size: 1rem; }
    dl { margin: 0; display: grid; gap: 8px; }
    dl div { display: flex; justify-content: space-between; gap: 16px; }
    dd { margin: 0; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .less { color: var(--accent); }
    .total { margin-top: 16px; padding-top: 14px; border-top: 1px solid #c4d0ca; display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-weight: 650; }
    .total b { font-size: 2.4rem; line-height: 1; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
    .actions { display: grid; gap: 8px; margin-top: 20px; }
    .action { display: block; width: 100%; min-height: 48px; padding: 12px; border: 1px solid var(--accent); border-radius: 10px; background: var(--accent); color: #fff; font-weight: 650; text-align: center; text-decoration: none; }
    .action.second { background: transparent; color: var(--accent); }
    .note { margin: 14px 0 0; font-size: .85rem; color: #52645c; }
    @container (max-width: 480px) {
      .form { padding: 22px 14px; }
      .quote { padding: 22px 14px; }
      .bar { padding: 12px 14px; }
      .options:not(.one) .option { padding: 10px 8px; gap: 4px; font-size: .85rem; }
      .options:not(.one) .option small { font-size: .75rem; }
    }
    @container (max-width: 345px) { .options:not(.one) .option { padding: 10px 7px; font-size: .8rem; } .options:not(.one) .option small { font-size: .72rem; } }
    @container (max-width: 325px) { .options { grid-template-columns: 1fr; } }
    @container (min-width: 820px) {
      .counters { grid-template-columns: 1fr 1fr; column-gap: 32px; }
      .card { grid-template-columns: 1.45fr 1fr; }
      .form { padding: 24px 28px; gap: 18px; }
      .quote { padding: 24px 28px; border-radius: 0 14px 14px 0; }
      .options.three { grid-template-columns: repeat(3, 1fr); }
      .options.three .option { flex-direction: column; align-items: flex-start; justify-content: center; gap: 0; }
      .bar { display: none; }
      .quote h3 { display: block; }
      .summary { position: sticky; top: 28px; }
    }`;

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
      this.state = { counts: {}, service: cfg.services[0].id, schedule: cfg.schedules[0].id, extras: [] };
      cfg.counters.forEach((c) => { this.state.counts[c.id] = c.start; });
      this.money = new Intl.NumberFormat(cfg.locale, { style: 'currency', currency: cfg.currency, maximumFractionDigits: 0 });
      this.attachShadow({ mode: 'open' }).innerHTML = this.template();
      this.shadowRoot.querySelector('.card').style.setProperty('--accent', cfg.accent);
      this.shadowRoot.addEventListener('change', () => this.read());
      this.shadowRoot.addEventListener('click', (event) => this.click(event));
      this.update();
    }

    template() {
      var cfg = this.cfg, money = this.money;
      var radios = (name, items, detail) => items.map((item, i) =>
        `<label class="option"><input type="radio" name="${name}" value="${esc(item.id)}"${i === 0 ? ' checked' : ''}><span>${esc(item.label)}</span><small>${esc(detail(item))}</small></label>`).join('');
      return `<style>${CSS}</style>
        <div class="card">
          <div class="form">
            <h2>${esc(cfg.title)}</h2>
            <fieldset><legend>Your home</legend><div class="counters">${cfg.counters.map((c) => `
              <div class="counter"><span>${esc(c.label)}</span><div class="stepper">
                <button type="button" data-count="${esc(c.id)}" data-step="-1" aria-label="Fewer ${esc(c.label.toLowerCase())}">&minus;</button>
                <output data-value="${esc(c.id)}" aria-label="${esc(c.label)}"></output>
                <button type="button" data-count="${esc(c.id)}" data-step="1" aria-label="More ${esc(c.label.toLowerCase())}">+</button>
              </div></div>`).join('')}</div></fieldset>
            <fieldset><legend>Type of clean</legend><div class="options one three">${radios('service', cfg.services, (s) => s.hint || '')}</div></fieldset>
            <fieldset><legend>How often</legend><div class="options">${radios('schedule', cfg.schedules, (s) => s.discount ? `${Math.round(s.discount * 100)}% off` : '')}</div></fieldset>
            <fieldset><legend>Extras</legend><div class="options">${cfg.extras.map((e) =>
              `<label class="option"><input type="checkbox" name="extras" value="${esc(e.id)}"><span>${esc(e.label)}</span><small>+${esc(money.format(e.price))}</small></label>`).join('')}</div></fieldset>
          </div>
          <div class="bar" aria-hidden="true"><span>Your quote</span><b data-total></b></div>
          <div class="quote"><div class="summary">
            <h3>Your quote</h3>
            <dl data-lines></dl>
            <div class="total" role="status"><span>Total per visit</span><b data-total></b></div>
            <div class="actions">
              ${cfg.email ? '<a class="action" data-email>Email this quote</a>' : ''}
              <button type="button" class="action${cfg.email ? ' second' : ''}" data-copy>Copy quote</button>
            </div>
            <p class="note">${esc(cfg.note)}</p></div>
          </div>
        </div>`;
    }

    read() {
      var root = this.shadowRoot;
      this.state.service = root.querySelector('[name=service]:checked').value;
      this.state.schedule = root.querySelector('[name=schedule]:checked').value;
      this.state.extras = Array.from(root.querySelectorAll('[name=extras]:checked'), (box) => box.value);
      this.update();
    }

    click(event) {
      var step = event.target.closest('[data-count]');
      if (step) {
        var counter = this.cfg.counters.find((c) => c.id === step.dataset.count);
        var next = this.state.counts[counter.id] + Number(step.dataset.step);
        this.state.counts[counter.id] = Math.min(counter.max, Math.max(counter.min, next));
        this.update();
      } else if (event.target.closest('[data-copy]')) this.copy(event.target.closest('[data-copy]'));
    }

    lines(result) {
      var rooms = this.cfg.counters.map((c) => `${this.state.counts[c.id]} ${c.short || c.label.toLowerCase()}`).join(', ');
      var rows = [[`${result.service.label} (${rooms})`, this.money.format(result.cleaning)]];
      if (result.discount) rows.push([`${result.schedule.label} discount`, '−' + this.money.format(result.discount), 'less']);
      result.extras.forEach((e) => rows.push([e.label, this.money.format(e.price)]));
      return rows;
    }

    text() {
      var result = calculate(this.cfg, this.state);
      return [`How often: ${result.schedule.label}`, '']
        .concat(this.lines(result).map((row) => `${row[0]}: ${row[1]}`), `Total per visit: ${this.money.format(result.total)}`, '', this.cfg.note).join('\n');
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
      root.querySelectorAll('[data-total]').forEach((el) => { el.textContent = this.money.format(result.total); });
      var email = root.querySelector('[data-email]');
      if (email) email.href = `mailto:${this.cfg.email}?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(this.text())}`;
    }

    async copy(button) {
      var label = 'Copied';
      try { await navigator.clipboard.writeText(this.text()); }
      catch (err) {
        // Older browsers and pages without https.
        var box = document.createElement('textarea');
        box.value = this.text(); box.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(box); box.select();
        if (!document.execCommand('copy')) label = 'Copying was blocked. Select the text instead.';
        box.remove();
      }
      button.textContent = label;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => { button.textContent = 'Copy quote'; }, 2000);
    }
  }

  if (!customElements.get('quote-calculator')) customElements.define('quote-calculator', QuoteCalculator);
})();
