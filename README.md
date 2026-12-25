# Quote Calculator Widget

A price calculator you can add to a page on your website. Visitors choose their options and see the price straight away.

The included demo is for a made-up cleaning business with made-up prices.

## Try it

**Live demo:** https://dielzsteven.github.io/quote-calculator/

Or download the files and double-click `index.html` to open it in your browser.

## Add it to your website

1. Upload `quote-calculator.js` to your website.
2. Paste this where the calculator should appear:

```html
<quote-calculator></quote-calculator>
<script src="quote-calculator.js"></script>
```

If you uploaded the file to a folder, change `quote-calculator.js` in the second line to its full address.

Your website builder must allow custom HTML and JavaScript. Some free plans do not.

## Change the prices

Open `quote-calculator.js` in a text editor. Everything you can change is in the `DEFAULTS` section at the top.

| Setting | What it does |
|---|---|
| `title`, `note` | The heading, and the small print under the price |
| `currency`, `locale` | For example `GBP` and `en-GB` |
| `accent` | The main colour. Choose a dark one so white text stays readable |
| `email` | Add your address to show an "Email this quote" button |
| `basePrice` | Charged on every visit |
| `counters` | Things people count, such as bedrooms, with a price for each. `short` is the word used in the quote, such as "2 bed" |
| `services` | `1.5` means 50% more than the standard price |
| `schedules` | `0.15` means 15% off |
| `extras` | Optional add-ons with a fixed price |

You can also leave the file alone and put your settings on the page:

```html
<quote-calculator>
  <script type="application/json">
    { "title": "Price your clean", "currency": "GBP", "locale": "en-GB", "basePrice": 50, "email": "you@example.com" }
  </script>
</quote-calculator>
<script src="quote-calculator.js"></script>
```

If you change a list such as `extras` this way, include the whole list. If the settings contain a typing mistake, the default prices are shown, so check the page after each change.

## How the price is worked out

1. Base price + rooms
2. Multiplied by the type of clean
3. Minus the discount for regular visits
4. Plus extras, which are never discounted

Example: 3 bedrooms, 2 bathrooms, deep clean, every 2 weeks, with oven and windows:

- (60 + 54 + 50) x 1.5 = 246
- 15% off = 37, leaving 209
- Oven 30 + windows 40 = **279 per visit**

Prices are rounded to whole numbers.

## Good to know

- Nothing visitors choose is stored or sent anywhere.
- "Email this quote" opens the visitor's own email app with the quote filled in. They press send themselves.
- It does not take payments or bookings.
- It works in current versions of Chrome, Edge, Safari and Firefox.
