# GG Streetwear: Handoff

Static storefront (HTML/CSS/vanilla JS). No build step, no backend. Open `index.html` in a browser or serve the folder with any static host.

## 1 File structure

```
index.html        Home: hero, shop, collections, about, contact
cart.html         Cart page (rendered by script.js)
script.js         All behaviour (cart, filters, active nav, contact form)
css/style.css     All styling (move style.css into a css/ folder)
logo-street.png, hoodie.jpg, GraphicTee.png, cargopants.png, snapback.png   Images (same folder as the HTML)
```

Note: `style.css` must live at `css/style.css`, because both HTML files link to that path.

## 2 What changed in this revision

| # | Request | What was done |
|---|---------|---------------|
| 1 | Remove the slider | Removed the hero image panel (product photo, overlay, GG badge, vertical text) and the duplicated hero block. The hero is now text + two buttons. |
| 2 | Handoff | This file. |
| 3 | Footer visible like the header | Footer is `position: fixed` at the bottom (header is sticky at the top). It holds the brand, Shop/About/Contact/Cart links, social links and copyright. Body has bottom padding so content is never covered. |
| 4 | 4 products at a glance | Product grid is 4 columns on desktop (container widened to 1240px). Images are square and not enlarged. 2 columns under 1100px. |
| 5 | Nav activeness visible | The current section gets white text, a solid underline and a light highlight, driven by scroll position (scroll spy in `script.js`). Clicking a link also sets it. |
| 6 | 5+ nav links, better buttons | Nav: Home, Shop, Collections, About, Contact, plus a Cart button with live count. Product cards: **Add to Cart** is the primary full-width button (white fill, cart icon, turns green with a check and shows a toast when added). **Buy Now** is the secondary outline button below it. |
| 7 | Contact | New `#contact` section: email, phone, location, hours, and a validated message form. |

Other changes made along the way:
- Product buttons now use `data-name / data-price / data-image` attributes instead of inline `onclick`.
- Cart logic moved out of `cart.html` into `script.js` (shared storage and count on every page). Cart page styles moved into `style.css`.
- New "Collections" section: tiles set the category filter and jump to the shop.
- New "About" section with four short feature blocks.

## 3 How it works

- **Cart**: stored in `localStorage` under the key `ggCart` as `[{name, price, image, quantity}]`. Adding an existing item increases its quantity.
- **Buy Now**: adds the item and goes to `cart.html`.
- **Filters**: gender and category filters combine; "No products found." shows if nothing matches.
- **Active nav**: `initNav()` in `script.js`. On `cart.html` no section link is highlighted, and the Cart button is marked active.
- **Layout variables**: `--header-h` and `--footer-h` in `:root` control sticky/fixed bar heights, scroll offset and body padding. Change them there, not in several places.

## 4 Needs your attention

1. **Placeholder contact details**: `hello@ggstreetwear.ph`, `+63 900 000 0000` and the hours are placeholders. Replace them in `index.html`.
2. **Contact form does not send anything.** It validates and shows a confirmation only. Connect it to a service (for example Formspree, EmailJS or your own endpoint) in `initContact()`.
3. **Checkout is a demo**: it shows an `alert` summary only. No payment or order storage.
4. **Social links** point to `streetwear.official` accounts. Confirm they are the real ones.
5. **Product data** (name, price, image) is repeated in the HTML for each card. For more than a handful of products, move it into a JS array and render the cards.
6. **Product tags**: the gender filter values (Men/Women) do not match the "Unisex" labels on the cards. Decide on one scheme.
7. **Interpretation of "slider"**: the original code had no carousel script, so the hero image panel was treated as the slider. If you meant something else, tell the next person which element.
8. The original `script.js` was not provided, so a new one was written. If the old one had other features, they need to be merged.

## 5 Suggested next steps

- Add size/colour selection before add-to-cart.
- Add a real checkout form (name, address, payment) and order confirmation.
- Add `alt` text review and image compression for faster loading.
- Test on real phones: the fixed header plus fixed footer takes about 140px of vertical space on small screens.
