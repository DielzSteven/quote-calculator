# Quote Calculator Widget

A price calculator you can add to a page on your website. Visitors choose their options and see the price straight away.

The included demo is for a made-up cleaning business with made-up prices.

## Try it

**Live demo:** https://dielzsteven.github.io/quote-calculator/

Or download the files and double-click `index.html` to open it in your browser.

Use **Customize widget** at the top of the demo to try your own color, currency and business name. This only changes what you see: refreshing the page resets it. To keep a color or currency, use the settings below.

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
| `showBooking` | `false` hides the "Book this quote" button |
| `bookingUrl` | Where booking requests are sent. See "Receive bookings" below |
| `shareLinks` | `false` hides "Share link" and leaves the page address alone |
| `promos` | Promo codes. `amount` is money off the first visit. Use `[]` for none |
| `promoHint` | The code offered as "Try ...". Leave it blank to hide the hint |
| `basePrice` | Charged on every visit |
| `counters` | Things people count, such as bedrooms, with a price for each. `short` is the word used in the quote, such as "2 bed" |
| `services` | `1.5` means 50% more than the standard price. `includes` is the "What's included" list |
| `schedules` | `0.15` means 15% off. `tag` adds a small label such as "Best value" |
| `extras` | Optional add-ons with a fixed price |
| `icon` | For `services` and `extras`: `sparkles`, `droplet`, `box`, `broom`, `home`, `calendar`, `oven`, `fridge`, `window` or `laundry`. Leave it out for no icon |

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

## Receive bookings

"Book this quote" asks for a name, email address and preferred date. **Until you connect it, the form is a demo and nothing is sent.** The form says so.

To receive real requests, set `bookingUrl` to the web address of a form service or automation tool that accepts JSON sent from a web page. Each request contains the name, email, date, chosen options and total. Send yourself a test booking before going live.

- Visitors only see the confirmation if the address accepts the request. Otherwise they are asked to try again.
- `bookingUrl` is visible to anyone who views the page's code, so do not put a password or secret key in it.
- Check the price again before confirming a booking. A visitor with technical skills could change what is sent.

## How the price is worked out

1. Base price + rooms
2. Multiplied by the type of clean
3. Minus the discount for regular visits
4. Plus extras, which are never discounted
5. Minus a promo code, on the first visit only

Example: 3 bedrooms, 2 bathrooms, deep clean, every 2 weeks, with oven and windows:

- (60 + 54 + 50) x 1.5 = 246
- 15% off = 37, leaving 209
- Oven 30 + windows 40 = **279 per visit**

Prices are rounded to whole numbers.

## Good to know

- Nothing is sent anywhere unless you set `bookingUrl`. Then only submitted booking requests are sent.
- The page address remembers the visitor's choices, so a shared or refreshed link shows the same quote. Names, emails and dates are never added to it.
- Links use your current prices. If you change your prices, old links show the new ones.
- Change the sample `FIRST15` code before going live, or set `promos` to `[]`. Anyone who views the page's code can find promo codes, so check them before confirming a booking.
- Use one calculator per page, or set `shareLinks` to `false` on the others.
- Changing the currency changes the symbol, not the amounts.
- "Email this quote" opens the visitor's own email app with the quote filled in. They press send themselves.
- It does not take payments, check your calendar or send confirmation emails.
- It works in current versions of Chrome, Edge, Safari and Firefox.
