/* =========================================================================
   STYLE YOURSELF — App logic: header, footer, cart, wishlist, rendering
   ========================================================================= */
const STORE = {
  phone: "+234 906 0000 000",
  whatsapp: "2349060000000",
  email: "hello@styleyourself.ng",
  instagram: "https://www.instagram.com/styleyourselfltd/",
  address: "G.O Plaza, Opposite Light Gold Estate, Lugbe / Airport Road, Abuja, Nigeria 901004",
};

const naira = (n) => "₦" + n.toLocaleString("en-NG");
const byId = (id) => PRODUCTS.find((p) => p.id === id);

/* ----------------------------- Cart / Wishlist --------------------------- */
const Cart = {
  get() { try { return JSON.parse(localStorage.getItem("sy_cart")) || []; } catch { return []; } },
  save(c) { localStorage.setItem("sy_cart", JSON.stringify(c)); updateCartUI(); },
  add(id, size, qty = 1) {
    const c = this.get();
    const key = id + "|" + (size || "");
    const ex = c.find((l) => l.key === key);
    if (ex) ex.qty += qty; else c.push({ key, id, size: size || "", qty });
    this.save(c); toast("Added to your bag");
  },
  setQty(key, qty) {
    let c = this.get();
    if (qty <= 0) c = c.filter((l) => l.key !== key);
    else c.find((l) => l.key === key).qty = qty;
    this.save(c);
  },
  remove(key) { this.save(this.get().filter((l) => l.key !== key)); },
  clear() { localStorage.removeItem("sy_cart"); localStorage.removeItem("sy_coupon"); updateCartUI(); },
  count() { return this.get().reduce((s, l) => s + l.qty, 0); },
  total() { return this.get().reduce((s, l) => { const p = byId(l.id); return s + (p ? p.price * l.qty : 0); }, 0); },
  coupon() { return localStorage.getItem("sy_coupon") || ""; },
  applyCoupon(code) {
    code = (code || "").trim().toUpperCase();
    if (!code) return { ok: false, msg: "Enter a code." };
    if (!COUPONS[code]) return { ok: false, msg: "That code isn't valid." };
    localStorage.setItem("sy_coupon", code); updateCartUI();
    return { ok: true, msg: `${COUPONS[code].label} applied.` };
  },
  removeCoupon() { localStorage.removeItem("sy_coupon"); updateCartUI(); },
};

/* ----------------------------- Commerce config --------------------------- */
const COUPONS = {
  STYLE10: { type: "pct", val: 10, label: "10% off" },
  WELCOME5: { type: "pct", val: 5, label: "5% welcome discount" },
  VIP20: { type: "pct", val: 20, label: "VIP 20% off" },
};
const DELIVERY = [
  { id: "sameday", label: "Same-Day Delivery — Abuja", fee: 3500, note: "Order before 3pm · within Abuja" },
  { id: "nationwide", label: "Nationwide Delivery", fee: 7500, note: "2–4 working days · Free over ₦150,000" },
  { id: "pickup", label: "Store Pickup — Lugbe", fee: 0, note: "Collect at G.O Plaza, free" },
];
const PAYMENTS = [
  { id: "paystack", label: "Card / Paystack", note: "Pay securely with debit/credit card" },
  { id: "flutterwave", label: "Flutterwave", note: "Card, bank & USSD" },
  { id: "transfer", label: "Bank Transfer", note: "Details shown after you place the order" },
  { id: "pod", label: "Pay on Delivery", note: "Abuja only" },
];
const FREE_SHIP_THRESHOLD = 150000;

/* Compute a full order summary for a given delivery method */
function orderSummary(deliveryId) {
  const subtotal = Cart.total();
  const code = Cart.coupon();
  let discount = 0;
  if (code && COUPONS[code]) discount = Math.round(subtotal * COUPONS[code].val / 100);
  const afterDisc = subtotal - discount;
  const d = DELIVERY.find((x) => x.id === deliveryId) || DELIVERY[1];
  let shipping = d.fee;
  if (d.id === "nationwide" && afterDisc >= FREE_SHIP_THRESHOLD) shipping = 0;
  return { subtotal, discount, code, shipping, total: afterDisc + shipping, delivery: d };
}

/* ------------------------------- Orders store ---------------------------- */
const Orders = {
  get() { try { return JSON.parse(localStorage.getItem("sy_orders")) || []; } catch { return []; } },
  add(order) { const o = this.get(); o.unshift(order); localStorage.setItem("sy_orders", JSON.stringify(o)); },
  last() { return this.get()[0] || null; },
};
function newOrderNo() {
  const t = Date.now().toString(36).toUpperCase().slice(-5);
  const r = Math.floor(Math.random() * 900 + 100);
  return `SY-${t}${r}`;
}

const Wish = {
  get() { try { return JSON.parse(localStorage.getItem("sy_wish")) || []; } catch { return []; } },
  has(id) { return this.get().includes(id); },
  toggle(id) {
    let w = this.get();
    if (w.includes(id)) { w = w.filter((x) => x !== id); toast("Removed from wishlist"); }
    else { w.push(id); toast("Saved to wishlist"); }
    localStorage.setItem("sy_wish", JSON.stringify(w));
    document.querySelectorAll(`[data-fav="${id}"]`).forEach((b) => b.classList.toggle("on", w.includes(id)));
    updateCartUI();
  },
};

/* --------------------------------- Toast --------------------------------- */
let toastT;
function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ----------------------------- Header / Footer --------------------------- */
function renderChrome(active = "") {
  const cats = (typeof CATEGORIES !== "undefined") ? CATEGORIES.map((c) => c.name) : [];
  const cols = (typeof PRODUCTS !== "undefined") ? [...new Set(PRODUCTS.map((p) => p.collection))] : [];
  const A = (h) => (active === h ? "active" : "");
  const catLinks = cats.map((c) => `<a href="shop.html?cat=${encodeURIComponent(c)}">${c}</a>`).join("");
  const colLinks = cols.map((c) => `<a href="collections.html?col=${encodeURIComponent(c)}">${c}</a>`).join("");
  const featImg = (typeof CATEGORIES !== "undefined" && CATEGORIES[4]) ? CATEGORIES[4].image : "assets/products/IMG_7523.jpg";

  const navHTML = `
    <a href="index.html" class="${A('index.html')}">Home</a>
    <div class="has-drop">
      <a href="shop.html" class="${A('shop.html')}">Shop <i>▾</i></a>
      <div class="drop mega">
        <div class="mega-cats">
          <span class="drop-h">Shop by Category</span>
          <div class="mega-grid">${catLinks}</div>
          <a class="drop-all" href="shop.html">View All Products →</a>
        </div>
        <a class="mega-feat" href="shop.html?cat=Shoes">
          <img src="${featImg}" alt="Featured category"/>
          <span><small>Featured</small>The Sneaker Vault</span>
        </a>
      </div>
    </div>
    <div class="has-drop">
      <a href="collections.html" class="${A('collections.html')}">Collections <i>▾</i></a>
      <div class="drop">
        <span class="drop-h">Shop by Collection</span>
        ${colLinks}
      </div>
    </div>
    <a href="looks.html" class="${A('looks.html')}">Shop The Look</a>
    <a href="styling.html" class="${A('styling.html')}">Styling</a>
    <a href="about.html" class="${A('about.html')}">About</a>
    <a href="store.html" class="${A('store.html')}">Store</a>
    <a href="contact.html" class="${A('contact.html')}">Contact</a>`;

  const mobileLinks = `
    <a href="index.html">Home</a>
    <a href="shop.html">Shop All</a>
    <div class="m-sub">${catLinks}</div>
    <a href="collections.html">Collections</a>
    <a href="looks.html">Shop The Look</a>
    <a href="styling.html">Styling</a>
    <a href="about.html">About</a>
    <a href="store.html">Store</a>
    <a href="contact.html">Contact</a>
    <a href="wishlist.html">Wishlist</a>`;

  document.getElementById("header").innerHTML = `
    <div class="announce">Complimentary Nationwide Delivery on Orders Over ₦150,000 · Same-Day Delivery in Abuja</div>
    <header class="site-header">
      <div class="wrap nav">
        <a class="brand" href="index.html">
          <img src="assets/logo/logo.jpg" alt="Style Yourself logo"/>
          <span class="bt">STYLE YOURSELF<small>Luxury Menswear · Abuja</small></span>
        </a>
        <nav class="main-nav">${navHTML}</nav>
        <div class="nav-actions">
          <button class="icon-btn" title="My Orders" onclick="location.href='orders.html'"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6.5 8-6.5s8 2.5 8 6.5"/></svg></button>
          <button class="icon-btn" title="Wishlist" onclick="location.href='wishlist.html'">♡<span class="cart-count" id="wishCount" style="display:none"></span></button>
          <button class="icon-btn" title="Bag" onclick="openCart()">⛁<span class="cart-count" id="cartCount" style="display:none"></span></button>
          <button class="burger" onclick="document.getElementById('mobileNav').classList.add('open')">☰</button>
        </div>
      </div>
    </header>
    <div class="mobile-nav" id="mobileNav">
      <button class="close" onclick="document.getElementById('mobileNav').classList.remove('open')">×</button>
      ${mobileLinks}
    </div>`;

  document.getElementById("footer").innerHTML = `
    <footer class="footer">
      <div class="wrap">
        <div class="cols">
          <div>
            <a class="brand" href="index.html">
              <img src="assets/logo/logo.jpg" alt="Style Yourself"/>
              <span class="bt">STYLE YOURSELF</span>
            </a>
            <p class="about-blurb">Getting dressed is usual — why not Style Yourself? Abuja's destination for luxury menswear, footwear, fragrance & travel.</p>
            <div class="socials">
              <a href="${STORE.instagram}" target="_blank" title="Instagram">◎</a>
              <a href="https://wa.me/${STORE.whatsapp}" target="_blank" title="WhatsApp">✆</a>
              <a href="mailto:${STORE.email}" title="Email">✉</a>
            </div>
          </div>
          <div>
            <h5>Shop</h5>
            <a href="shop.html?cat=Shirts">Shirts</a><a href="shop.html?cat=Shoes">Shoes</a>
            <a href="shop.html?cat=Perfumes">Perfumes</a><a href="shop.html?cat=Belts">Belts</a>
            <a href="shop.html?cat=Travel">Travel Collection</a>
          </div>
          <div>
            <h5>Company</h5>
            <a href="about.html">About Us</a><a href="looks.html">Shop The Look</a>
            <a href="styling.html">Personal Styling</a><a href="store.html">Store Locator</a>
            <a href="orders.html">My Orders</a><a href="contact.html">Contact</a>
          </div>
          <div>
            <h5>Client Care</h5>
            <a href="contact.html">Shipping & Delivery</a><a href="contact.html">Returns & Exchanges</a>
            <a href="contact.html">FAQs</a><a href="contact.html">Privacy Policy</a>
            <a href="contact.html">Terms & Conditions</a>
          </div>
        </div>
        <div class="legal">
          <span>© ${new Date().getFullYear()} Style Yourself Ltd. All rights reserved.</span>
          <span>${STORE.address}</span>
        </div>
      </div>
    </footer>`;

  // Cart drawer
  const drawer = document.createElement("div");
  drawer.innerHTML = `
    <div class="drawer-bg" id="drawerBg" onclick="closeCart()"></div>
    <aside class="drawer" id="cartDrawer" aria-label="Shopping bag">
      <div class="drawer-head"><h3>Your Bag</h3><button class="icon-btn" onclick="closeCart()" style="font-size:24px">×</button></div>
      <div class="drawer-body" id="cartBody"></div>
      <div class="drawer-foot" id="cartFoot"></div>
    </aside>`;
  document.body.appendChild(drawer);

  updateCartUI();
}

function openCart() { document.getElementById("drawerBg").classList.add("open"); document.getElementById("cartDrawer").classList.add("open"); }
function closeCart() { document.getElementById("drawerBg").classList.remove("open"); document.getElementById("cartDrawer").classList.remove("open"); }

function updateCartUI() {
  const cc = Cart.count();
  const cEl = document.getElementById("cartCount");
  if (cEl) { cEl.textContent = cc; cEl.style.display = cc ? "grid" : "none"; }
  const wc = Wish.get().length;
  const wEl = document.getElementById("wishCount");
  if (wEl) { wEl.textContent = wc; wEl.style.display = wc ? "grid" : "none"; }

  const body = document.getElementById("cartBody");
  if (!body) return;
  const lines = Cart.get();
  if (!lines.length) { body.innerHTML = `<div class="empty"><p>Your bag is empty.</p><br><a class="btn dark-ghost sm" href="shop.html">Start Shopping</a></div>`; document.getElementById("cartFoot").innerHTML = ""; return; }
  body.innerHTML = lines.map((l) => {
    const p = byId(l.id); if (!p) return "";
    return `<div class="cart-line">
      <img src="${p.image}" alt="${p.name}"/>
      <div class="cl-info">
        <div class="n">${p.name}</div>
        <div class="v">${l.size ? "Size: " + l.size + " · " : ""}${naira(p.price)}</div>
        <div class="qty">
          <button onclick="Cart.setQty('${l.key}',${l.qty - 1})">−</button>
          <span>${l.qty}</span>
          <button onclick="Cart.setQty('${l.key}',${l.qty + 1})">+</button>
        </div>
        <button class="cl-rm" onclick="Cart.remove('${l.key}')">Remove</button>
      </div>
    </div>`;
  }).join("");
  document.getElementById("cartFoot").innerHTML = `
    <div class="tot"><span>Subtotal</span><span>${naira(Cart.total())}</span></div>
    <div class="vat">Shipping & discounts calculated at checkout.</div>
    <button class="btn gold block" onclick="location.href='checkout.html'">Checkout</button>
    <button class="btn dark-ghost block sm" style="margin-top:10px" onclick="location.href='cart.html'">View Bag</button>`;
}

/* WhatsApp order — used as a fallback / "order via WhatsApp" option */
function whatsappOrder(order) {
  const lines = (order && order.items) || Cart.get().map((l) => { const p = byId(l.id); return { name: p.name, size: l.size, qty: l.qty, price: p.price }; });
  let msg = "Hello Style Yourself! I'd like to order:%0A%0A";
  lines.forEach((l) => { msg += `• ${l.name}${l.size ? " (" + l.size + ")" : ""} ×${l.qty} — ${naira(l.price * l.qty)}%0A`; });
  if (order && order.no) msg += `%0AOrder Ref: ${order.no}`;
  msg += `%0ATotal: ${naira(order ? order.total : Cart.total())}`;
  window.open(`https://wa.me/${STORE.whatsapp}?text=${msg}`, "_blank");
}

/* Add an item to the bag and head straight to checkout */
function addAndCheckout(id, size) { Cart.add(id, size || ""); location.href = "checkout.html"; }

/* ------------------------------- Product card ---------------------------- */
function productCard(p) {
  const badge = p.badges && p.badges.length
    ? `<span class="badge ${/Best|Premium|Limited/.test(p.badges[0]) ? "gold" : ""}">${p.badges[0]}</span>` : "";
  return `<article class="card">
    ${badge}
    <button class="fav ${Wish.has(p.id) ? "on" : ""}" data-fav="${p.id}" onclick="event.preventDefault();Wish.toggle('${p.id}')" title="Save">♥</button>
    <a class="ph" href="product.html?id=${p.id}">
      <img src="${p.image}" alt="${p.name}" loading="lazy"/>
      <div class="quick"><button class="btn block sm" onclick="event.preventDefault();Cart.add('${p.id}','${(p.sizes&&p.sizes[0])||""}');openCart()">Quick Add</button></div>
    </a>
    <div class="body">
      <span class="brand">${p.brand}</span>
      <a href="product.html?id=${p.id}"><div class="pname">${p.name}</div></a>
      <div class="price">${naira(p.price)}</div>
    </div>
  </article>`;
}

function renderGrid(target, items) {
  const el = typeof target === "string" ? document.getElementById(target) : target;
  el.innerHTML = items.map(productCard).join("");
}

/* Newsletter / generic non-functional forms → friendly toast */
function fakeSubmit(e, msg) { e.preventDefault(); e.target.reset && e.target.reset(); toast(msg || "Thank you — we'll be in touch."); }
