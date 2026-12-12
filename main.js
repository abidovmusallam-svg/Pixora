var cart = [];
var cartCount = 0;
var totalPrice = 0;
var currentType = "all";
var searchText = "";
var months = 3;
var loadTime = 5000 + Math.floor(Math.random() * 3001);
var loadTimer = setTimeout(finishLoading, loadTime);

function finishLoading() {
  clearTimeout(loadTimer);
  document.getElementById("loader").classList.add("hidden");
  document.body.classList.remove("locked");
}

function showMessage(text, type) {
  var icon = "fa-circle-check";
  if (type === "error") {
    icon = "fa-circle-exclamation";
  }
  var note = document.createElement("div");
  note.className = "note " + type;
  note.innerHTML = '<i class="fa-solid ' + icon + '"></i><span>' + text + '</span><button onclick="this.parentElement.remove()"><i class="fa-solid fa-xmark"></i></button>';
  document.getElementById("notes").appendChild(note);
  setTimeout(function () {
    note.remove();
  }, 3500);
}

function toggleMenu(id) {
  document.getElementById(id).classList.toggle("open");
}

function applyFilters() {
  var cards = document.querySelectorAll(".phone-card");
  var shown = 0;
  for (var i = 0; i < cards.length; i++) {
    var matchType = currentType === "all" || cards[i].getAttribute("data-type") === currentType;
    var matchText = cards[i].getAttribute("data-name").toLowerCase().indexOf(searchText) !== -1;
    cards[i].style.display = "none";
    if (matchType && matchText) {
      cards[i].style.display = "";
      shown = shown + 1;
    }
  }
  document.getElementById("emptyText").style.display = shown === 0 ? "block" : "none";
}

function filterPhone(type) {
  currentType = type;
  applyFilters();
}

function searchPhones(value) {
  searchText = value.trim().toLowerCase();
  applyFilters();
}

function sortPhones(mode) {
  var grid = document.getElementById("phoneGrid");
  var cards = Array.prototype.slice.call(grid.children);
  cards.sort(function (a, b) {
    var pa = Number(a.getAttribute("data-price"));
    var pb = Number(b.getAttribute("data-price"));
    if (mode === "low") {
      return pa - pb;
    }
    if (mode === "high") {
      return pb - pa;
    }
    return Number(a.getAttribute("data-order")) - Number(b.getAttribute("data-order"));
  });
  for (var i = 0; i < cards.length; i++) {
    grid.appendChild(cards[i]);
  }
}

function saveCart() {
  try {
    localStorage.setItem("phoneCart", JSON.stringify(cart));
  } catch (e) {
    return;
  }
}

function loadCart() {
  try {
    cart = JSON.parse(localStorage.getItem("phoneCart")) || [];
  } catch (e) {
    cart = [];
  }
}

function formatPrice(value) {
  return value.toLocaleString("ru-RU") + " so'm";
}

function renderCart() {
  var list = document.getElementById("cartList");
  var html = "";
  cartCount = 0;
  totalPrice = 0;
  for (var i = 0; i < cart.length; i++) {
    cartCount = cartCount + cart[i].qty;
    totalPrice = totalPrice + cart[i].price * cart[i].qty;
    html = html + '<div class="cart-item"><span class="cart-name">' + cart[i].name + '</span><div class="cart-qty"><button onclick="changeQty(' + i + ', -1)"><i class="fa-solid fa-minus"></i></button><b>' + cart[i].qty + '</b><button onclick="changeQty(' + i + ', 1)"><i class="fa-solid fa-plus"></i></button></div><span class="cart-sum">' + formatPrice(cart[i].price * cart[i].qty) + '</span><button class="cart-del" onclick="removeItem(' + i + ')"><i class="fa-solid fa-trash"></i></button></div>';
  }
  if (cart.length === 0) {
    html = '<p class="cart-empty">Savat hozircha bo\'sh</p>';
  }
  list.innerHTML = html;
  updateCart();
}

function updateCart() {
  document.getElementById("cartCount").textContent = cartCount;
  document.getElementById("cartTotal").textContent = formatPrice(totalPrice);
  document.getElementById("cartMonthly").textContent = formatPrice(Math.round(totalPrice / months)) + " / oy";
}

function addProduct(button) {
  var name = button.getAttribute("data-name");
  var price = Number(button.getAttribute("data-price"));
  var found = false;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].name === name) {
      cart[i].qty = cart[i].qty + 1;
      found = true;
    }
  }
  if (!found) {
    cart.push({ name: name, price: price, qty: 1 });
  }
  saveCart();
  renderCart();
  showMessage(name + " savatga qo'shildi", "success");
}

function changeQty(index, delta) {
  cart[index].qty = cart[index].qty + delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
  renderCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
  showMessage("Mahsulot savatdan olib tashlandi", "success");
}

function setMonths(value) {
  months = Number(value);
  updateCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
}

function orderNow() {
  if (cartCount === 0) {
    showMessage("Savat bo'sh", "error");
    return;
  }
  clearCart();
  toggleMenu("cart");
  showMessage("Buyurtmangiz qabul qilindi, tez orada bog'lanamiz", "success");
}

function closePanels() {
  document.getElementById("cart").classList.remove("open");
  document.getElementById("nav").classList.remove("open");
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

window.onscroll = function () {
  var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById("progressFill").style.width = (window.scrollY / maxScroll) * 100 + "%";
  document.getElementById("header").classList.toggle("scrolled", window.scrollY > 60);
  document.getElementById("topBtn").classList.toggle("show", window.scrollY > 600);
};

document.onkeydown = function (event) {
  if (event.key === "Escape") {
    closePanels();
  }
};
document.getElementById("loader").style.setProperty("--time", loadTime + "ms");
document.body.classList.add("locked");
loadCart();
renderCart();

var payType = "cash";

function setPayType(type) {
  payType = type;
  document.getElementById("cashBtn").classList.toggle("active", type === "cash");
  document.getElementById("partBtn").classList.toggle("active", type === "part");
  document.getElementById("installmentBox").style.display = type === "part" ? "flex" : "none";
  document.getElementById("cashNote").style.display = type === "cash" ? "block" : "none";
}

function orderNow() {
  if (cartCount === 0) {
    showMessage("Savat bo'sh", "error");
    return;
  }
  var msg = payType === "cash"
    ? "Naqd to'lov bo'yicha buyurtmangiz qabul qilindi, tez orada bog'lanamiz"
    : months + " oylik muddatli to'lov bo'yicha buyurtmangiz qabul qilindi, tez orada bog'lanamiz";
  clearCart();
  toggleMenu("cart");
  showMessage(msg, "success");
}
function applyTheme(theme) {
  var isDark = theme === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  var icon = document.getElementById("themeIcon");
  if (icon) {
    icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }
}

function toggleTheme() {
  var next = document.documentElement.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem("pixoraTheme", next);
  } catch (e) {
    return;
  }
}

function loadTheme() {
  try {
    var saved = localStorage.getItem("pixoraTheme") || "light";
    applyTheme(saved);
  } catch (e) {
    return;
  }
}
function initScrollDraw() {
  var heads = document.querySelectorAll(".section-head");
  var items = document.querySelectorAll(
    ".phone-card, .table-wrap, .service-row, .trade-form, .benefit-card, .contact-card, .faq-item"
  );

  for (var i = 0; i < items.length; i++) {
    items[i].classList.add("scroll-draw");
    items[i].style.setProperty("--delay", (i % 4) * 90 + "ms");
  }

  if (!("IntersectionObserver" in window)) {
    for (var j = 0; j < heads.length; j++) {
      heads[j].classList.add("drawn");
    }
    for (var k = 0; k < items.length; k++) {
      items[k].classList.add("drawn");
    }
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      for (var m = 0; m < entries.length; m++) {
        if (entries[m].isIntersecting) {
          entries[m].target.classList.add("drawn");
          observer.unobserve(entries[m].target);
        }
      }
    },
    { threshold: 0.12 }
  );

  for (var n = 0; n < heads.length; n++) {
    observer.observe(heads[n]);
  }
  for (var p = 0; p < items.length; p++) {
    observer.observe(items[p]);
  }
}

initScrollDraw();