/* GG Streetwear: shared script (home page + cart page) */

const CART_KEY = "ggCart";

/* ---------- Cart storage ---------- */
function getCart() {
  let data;
  try { data = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { data = []; }
  return data.map(item => ({
    name: item.name,
    price: Number(item.price) || 0,
    image: item.image || "",
    quantity: Math.max(1, Number(item.quantity) || 1)
  }));
}

function saveCartData(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function cartTotals(cart) {
  return {
    items: cart.reduce((s, i) => s + i.quantity, 0),
    price: cart.reduce((s, i) => s + i.price * i.quantity, 0)
  };
}

function formatPrice(price) {
  return "₱" + price.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function updateCartCount(bump) {
  const el = document.getElementById("cart-count");
  if (!el) return;
  el.textContent = cartTotals(getCart()).items;
  if (bump) {
    el.classList.remove("bump");
    void el.offsetWidth;
    el.classList.add("bump");
  }
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* ---------- Add / Buy ---------- */
function addToCart(name, price, image) {
  const cart = getCart();
  const existing = cart.find(i => i.name === name);
  if (existing) existing.quantity += 1;
  else cart.push({ name, price: Number(price), image, quantity: 1 });
  saveCartData(cart);
  updateCartCount(true);
}

function buyNow(name, price, image) {
  addToCart(name, price, image);
  window.location.href = "cart.html";
}

/* ---------- Home page ---------- */
function initShop() {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  // Add to cart / buy now buttons
  grid.addEventListener("click", e => {
    const btn = e.target.closest("button[data-name]");
    if (!btn) return;
    const { name, price, image } = btn.dataset;

    if (btn.classList.contains("buy-btn")) {
      buyNow(name, price, image);
      return;
    }

    addToCart(name, price, image);
    showToast(name + " added to cart");
    const original = btn.textContent;
    btn.classList.add("added");
    btn.textContent = "Added";
    setTimeout(() => {
      btn.classList.remove("added");
      btn.textContent = original;
    }, 1200);
  });

  // Filters
  const state = { gender: "All", category: "All" };
  const cards = grid.querySelectorAll(".card");
  const empty = document.getElementById("no-products");

  function applyFilters() {
    let visible = 0;
    cards.forEach(card => {
      const ok =
        (state.gender === "All" || card.dataset.gender === state.gender) &&
        (state.category === "All" || card.dataset.category === state.category);
      card.hidden = !ok;
      if (ok) visible++;
    });
    if (empty) empty.hidden = visible !== 0;
  }

  function setActive(groupId, attr, value) {
    document.querySelectorAll("#" + groupId + " .filter-btn").forEach(b => {
      b.classList.toggle("active", b.dataset[attr] === value);
    });
  }

  document.getElementById("gender-filter").addEventListener("click", e => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    state.gender = btn.dataset.gender;
    setActive("gender-filter", "gender", state.gender);
    applyFilters();
  });

  document.getElementById("category-filter").addEventListener("click", e => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    state.category = btn.dataset.category;
    setActive("category-filter", "category", state.category);
    applyFilters();
  });

  // Collection tiles set the category filter, then scroll to the shop
  document.querySelectorAll(".collection-tile").forEach(tile => {
    tile.addEventListener("click", () => {
      state.category = tile.dataset.category;
      setActive("category-filter", "category", state.category);
      applyFilters();
    });
  });
}

/* ---------- Active navigation (scroll spy) ---------- */
function initNav() {
  const links = document.querySelectorAll(".main-nav .nav-link");
  if (!links.length) return;

  // Cart page: nothing in the nav is the current page
  if (document.body.classList.contains("cart-page")) return;

  const sections = [];
  links.forEach(link => {
    const id = (link.getAttribute("href") || "").replace("#", "");
    const section = id && document.getElementById(id);
    if (section) sections.push({ id, link, section });
  });

  function setActive(id) {
    sections.forEach(s => {
      const on = s.id === id;
      s.link.classList.toggle("active", on);
      if (on) s.link.setAttribute("aria-current", "true");
      else s.link.removeAttribute("aria-current");
    });
  }

  function onScroll() {
    const line = window.scrollY + window.innerHeight * 0.35;
    let current = sections[0].id;
    sections.forEach(s => { if (s.section.offsetTop <= line) current = s.id; });
    // At the very bottom, highlight the last section
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }
    setActive(current);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  links.forEach(l => l.addEventListener("click", () => {
    const id = l.getAttribute("href").replace("#", "");
    setActive(id);
  }));
  onScroll();
}

/* ---------- Contact form ---------- */
function initContact() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  function setError(input, message) {
    const field = input.closest(".form-field");
    field.classList.toggle("invalid", !!message);
    field.querySelector(".error").textContent = message || "";
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.elements.name;
    const email = form.elements.email;
    const message = form.elements.message;
    let ok = true;

    if (!name.value.trim()) { setError(name, "Please enter your name."); ok = false; } else setError(name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { setError(email, "Please enter a valid email."); ok = false; } else setError(email);
    if (message.value.trim().length < 5) { setError(message, "Please write a short message."); ok = false; } else setError(message);

    if (!ok) return;

    // No backend yet: see HANDOFF.md
    form.reset();
    showToast("Message sent. We'll get back to you soon!");
  });
}

/* ---------- Cart page ---------- */
function initCartPage() {
  const cartItems = document.getElementById("cart-items");
  if (!cartItems) return;

  const summary = document.getElementById("cart-summary");
  let cart = getCart();
  saveCartData(cart);

  function save() {
    saveCartData(cart);
    render();
  }

  function render() {
    const totals = cartTotals(cart);
    updateCartCount(false);
    cartItems.innerHTML = "";

    if (cart.length === 0) {
      cartItems.innerHTML =
        '<div class="empty-cart"><h2>Your Cart is Empty</h2>' +
        "<p>You haven't added any products yet.</p>" +
        '<a href="index.html#shop" class="btn">Start Shopping</a></div>';
      summary.hidden = true;
      return;
    }

    summary.hidden = false;

    cart.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "cart-item";

      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.name;

      const info = document.createElement("div");
      info.className = "item-info";

      const name = document.createElement("h3");
      name.textContent = item.name;

      const price = document.createElement("p");
      price.className = "item-price";
      price.textContent = formatPrice(item.price);

      const controls = document.createElement("div");
      controls.className = "quantity-controls";

      const minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "-";
      minus.setAttribute("aria-label", "Decrease quantity");
      minus.onclick = () => {
        cart[index].quantity -= 1;
        if (cart[index].quantity <= 0) cart.splice(index, 1);
        save();
      };

      const qty = document.createElement("span");
      qty.textContent = item.quantity;

      const plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.setAttribute("aria-label", "Increase quantity");
      plus.onclick = () => { cart[index].quantity += 1; save(); };

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-btn";
      remove.textContent = "REMOVE";
      remove.onclick = () => { cart.splice(index, 1); save(); };

      controls.append(minus, qty, plus);
      info.append(name, price, controls);
      row.append(img, info, remove);
      cartItems.appendChild(row);
    });

    document.getElementById("total-items").textContent = totals.items;
    document.getElementById("subtotal").textContent = formatPrice(totals.price);
    document.getElementById("total-price").textContent = formatPrice(totals.price);
  }

  document.getElementById("checkout-btn").addEventListener("click", () => {
    if (cart.length === 0) { alert("Your cart is empty!"); return; }
    const totals = cartTotals(cart);
    alert(
      "GG STREETWEAR ORDER SUMMARY\n\n" +
      "Total Products: " + totals.items + "\n" +
      "Total Amount: " + formatPrice(totals.price) +
      "\n\nThank you for shopping with us!"
    );
  });

  render();
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  updateCartCount(false);
  initShop();
  initNav();
  initContact();
  initCartPage();
});
