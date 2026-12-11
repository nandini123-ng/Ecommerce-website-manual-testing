const products = [
  {id:1,name:"Classic Backpack",description:"Everyday bag with a clean design.",price:1299,emoji:"🎒"},
  {id:2,name:"Wireless Headphones",description:"Comfortable audio for every day.",price:2199,emoji:"🎧"},
  {id:3,name:"Smart Watch",description:"A simple companion for your routine.",price:3499,emoji:"⌚"},
  {id:4,name:"Running Shoes",description:"Lightweight shoes for daily walks.",price:1899,emoji:"👟"},
  {id:5,name:"Travel Bottle",description:"Reusable bottle for work and travel.",price:499,emoji:"🧴"},
  {id:6,name:"Desk Lamp",description:"Soft light for your study space.",price:899,emoji:"💡"},
  {id:7,name:"Sunglasses",description:"A timeless everyday accessory.",price:799,emoji:"🕶️"},
  {id:8,name:"Notebook Set",description:"Three notebooks for your ideas.",price:299,emoji:"📓"}
];

let cart = [];
const $ = (id) => document.getElementById(id);
const money = (amount) => "₹" + amount.toLocaleString("en-IN", {minimumFractionDigits:2, maximumFractionDigits:2});

function renderProducts(list = products) {
  $("productGrid").innerHTML = list.map(p => `
    <article class="product-card">
      <div class="product-art" aria-hidden="true">${p.emoji}</div>
      <div class="product-info"><h3>${p.name}</h3><p>${p.description}</p>
        <div class="product-bottom"><strong>${money(p.price)}</strong>
          <button class="add-button" data-add="${p.id}">Add to cart</button></div>
      </div>
    </article>`).join("");
  $("noResults").classList.toggle("hidden", list.length !== 0);
}
function renderCart() {
  $("cartCount").textContent = cart.reduce((sum,item) => sum + item.quantity, 0);
  $("cartItems").innerHTML = cart.length ? cart.map(item => `
    <div class="cart-row"><div><strong>${item.name}</strong><small>${money(item.price)} × ${item.quantity}</small></div>
      <div><strong>${money(item.price * item.quantity)}</strong><br><button class="remove-button" data-remove="${item.id}">Remove</button></div>
    </div>`).join("") : '<p class="empty">Your cart is empty.</p>';
  $("cartTotal").textContent = money(cart.reduce((sum,item) => sum + item.price * item.quantity, 0));
}
function openCart(){ $("cartPanel").classList.add("open"); $("overlay").classList.add("show"); }
function closeCart(){ $("cartPanel").classList.remove("open"); $("overlay").classList.remove("show"); }

$("productGrid").addEventListener("click", event => {
  const id = Number(event.target.dataset.add);
  if (!id) return;
  const product = products.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({...product, quantity:1});
  renderCart();
});
$("cartItems").addEventListener("click", event => {
  const id = Number(event.target.dataset.remove);
  if (!id) return;
  cart = cart.filter(item => item.id !== id);
  renderCart();
});
$("searchInput").addEventListener("input", event => {
  const term = event.target.value.trim().toLowerCase();
  renderProducts(products.filter(p => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term)));
});
$("cartToggle").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
$("overlay").addEventListener("click", closeCart);
$("clearCart").addEventListener("click", () => { cart = []; renderCart(); $("cartMessage").textContent = "Cart cleared."; });
$("checkoutButton").addEventListener("click", () => {
  if (!cart.length) { $("cartMessage").textContent = "Add a product before checkout."; return; }
  $("cartMessage").textContent = "";
  $("checkoutDialog").showModal();
});
$("closeCheckout").addEventListener("click", () => $("checkoutDialog").close());

document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t === tab));
  $("loginForm").classList.toggle("hidden", tab.dataset.tab !== "login");
  $("registerForm").classList.toggle("hidden", tab.dataset.tab !== "register");
}));

$("registerForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("registerName").value.trim();
  const email = $("registerEmail").value.trim().toLowerCase();
  const password = $("registerPassword").value;
  const users = JSON.parse(localStorage.getItem("shopeaseUsers") || "[]");
  if (users.some(user => user.email === email)) { $("registerMessage").textContent = "An account with this email already exists."; return; }
  users.push({name,email,password});
  localStorage.setItem("shopeaseUsers", JSON.stringify(users));
  $("registerMessage").textContent = "Account created successfully. You can now log in.";
  $("registerForm").reset();
});
$("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  const email = $("loginEmail").value.trim().toLowerCase();
  const password = $("loginPassword").value;
  const users = JSON.parse(localStorage.getItem("shopeaseUsers") || "[]");
  const user = users.find(item => item.email === email && item.password === password);
  $("loginMessage").textContent = user ? `Welcome, ${user.name}! Login successful.` : "Invalid email or password.";
});
$("checkoutForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("customerName").value.trim();
  alert(`Thank you, ${name}! Your demo order has been placed. No payment was collected.`);
  cart = [];
  renderCart();
  $("checkoutDialog").close();
  $("checkoutForm").reset();
  closeCart();
});

renderProducts();
renderCart();
