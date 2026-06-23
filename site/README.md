# STYLE YOURSELF — Luxury Menswear (Abuja)

A premium, fully responsive e-commerce front-end built from the store's own product
photography and price screenshots.

## Run it
```bash
cd site
python3 -m http.server 8000
# open http://localhost:8000
```
It's pure static HTML/CSS/JS — no build step. Deploy to any host (Netlify, Vercel,
GitHub Pages, S3) by uploading the `site/` folder.

## Pages
| File | Purpose |
|------|---------|
| `index.html` | Home — hero, categories, new arrivals, best sellers, Shop-the-Look, brands, why-us, testimonials, Instagram, newsletter |
| `shop.html` | Full catalogue with live category / brand / price filters + sorting (`?cat=` deep-links) |
| `product.html` | Product detail (`?id=`) — gallery, sizes, add-to-bag, wishlist, WhatsApp enquiry |
| `collections.html` | Shop by curated collection (Executive, Airport Luxury, Weekend…) |
| `looks.html` | Shop The Look — complete outfits, add the whole look in one tap |
| `styling.html` | Personal styling consultation booking |
| `about.html` | Brand story + showroom gallery |
| `store.html` | Store locator, map, hours, call / WhatsApp / directions |
| `contact.html` | Contact form + client-care FAQ |
| `wishlist.html` | Saved items |

Cart and wishlist persist in `localStorage`; checkout hands off to WhatsApp with a
pre-filled order (swap for Paystack/Flutterwave when wiring a backend).

## How the images & prices were organised
- **Product images**: the `Style Yourself Images` shoot (HEIC) was converted to web JPEGs
  in `assets/products/`. Each photo was visually identified and slotted into the right
  department (Shirts, T-Shirts/Polos, Jeans, Jackets, Shoes, Perfumes, Caps, Belts, Travel).
- **Store-interior shots** (IMG_7513–7520) were routed to the About & Store galleries.
- **Prices**: read directly from `Style Yourself Screenshot of Prices` and matched to the
  corresponding product. Examples:
  - Aztec / marble / tie-dye shirts — ₦30,000
  - Olive graphic tees — ₦25,000 · Premium polo — ₦40,000
  - Crystal sweatshirt / smoke-wash denim — ₦45,000
  - Porsche leather bomber — ₦120,000
  - AJ4 Lightning ₦310,000 · AJ4 Sail ₦516,000 · AJ4 Grey/Black ₦645,000
  - Leather loafers ₦350,000 · Hermès slides ₦170,000 · Baroque slip-ons ₦95,000
  - Bleu de Chanel ₦385,000 · Ex Nihilo Fleur Narcotique ₦620,000 · Club de Nuit ₦135,000 ·
    Emeer ₦70,000 · Maahir Black ₦50,000
  - NY cap ₦20,000 · Denim bucket hat ₦35,000 · Chieftain belt ₦50,000 · Batis belt ₦25,000
  - Hardshell trolleys ₦250,000
- **Logo**: `assets/logo/logo.jpg`, used in the header, footer and favicon.

All product data lives in one place: `assets/js/data.js`. Add or edit products there.

## Notes for going live
- Replace placeholder phone (`+234 906 0000 000`) and email in `assets/js/app.js` → `STORE`.
- Wire a real payment gateway and order backend at the `checkout()` function.
- Watches/fragrance-gift-set categories from the brief are scaffolded in the nav but have
  no inventory yet — add items to `data.js` and they appear automatically in Shop filters.
