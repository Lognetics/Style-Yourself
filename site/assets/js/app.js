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
  count() { return this.get().reduce((s, l) => s + l.qty, 0); },
  total() { return this.get().reduce((s, l) => { const p = byId(l.id); return s + (p ? p.price * l.qty : 0); }, 0); },
};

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
  const links = [
    ["index.html", "Home"], ["shop.html", "Shop"], ["collections.html", "Collections"],
    ["looks.html", "Shop The Look"], ["styling.html", "Styling"], ["about.html", "About"],
    ["store.html", "Store"], ["contact.html", "Contact"],
  ];
  const navHTML = links.map(([h, t]) =>
    `<a href="${h}" class="${active === h ? "active" : ""}">${t}</a>`).join("");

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
          <button class="icon-btn" title="Wishlist" onclick="location.href='wishlist.html'">♡<span class="cart-count" id="wishCount" style="display:none"></span></button>
          <button class="icon-btn" title="Bag" onclick="openCart()">⛁<span class="cart-count" id="cartCount" style="display:none"></span></button>
          <button class="burger" onclick="document.getElementById('mobileNav').classList.add('open')">☰</button>
        </div>
      </div>
    </header>
    <div class="mobile-nav" id="mobileNav">
      <button class="close" onclick="document.getElementById('mobileNav').classList.remove('open')">×</button>
      ${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}
      <a href="wishlist.html">Wishlist</a>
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
            <a href="contact.html">Contact</a>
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
    <div class="vat">Shipping & duties calculated at checkout.</div>
    <button class="btn gold block" onclick="checkout()">Checkout</button>
    <button class="btn dark-ghost block sm" style="margin-top:10px" onclick="closeCart()">Continue Shopping</button>`;
}

function checkout() {
  const lines = Cart.get();
  if (!lines.length) return;
  let msg = "Hello Style Yourself! I'd like to order:%0A%0A";
  lines.forEach((l) => { const p = byId(l.id); msg += `• ${p.name}${l.size ? " (" + l.size + ")" : ""} ×${l.qty} — ${naira(p.price * l.qty)}%0A`; });
  msg += `%0ATotal: ${naira(Cart.total())}`;
  window.open(`https://wa.me/${STORE.whatsapp}?text=${msg}`, "_blank");
}

/* ------------------------------- Product card ---------------------------- */
function productCard(p) {
  const badge = p.badges && p.badges.length
    ? `<span class="badge ${/Best|Premium|Limited/.test(p.badges[0]) ? "gold" : ""}">${p.badges[0]}</span>` : "";
  return `<article class="card">
    ${badge}
    <button class="fav ${Wish.has(p.id) ? "on" : ""}" data-fav="${p.id}" onclick="event.preventDefault();Wish.toggle('${p.id}')" title="Save">♥</button>
    <a class="ph" href="product.html?id=${p.id}">
      <img src="${p.image}" alt="${p.name}" loading="lazy"/>
      <div class="quick"><button class="btn block sm" onclick="event.preventDefault();Cart.add('${p.id}','${(p.sizes&&p.sizes[0])||""}')">Quick Add</button></div>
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
