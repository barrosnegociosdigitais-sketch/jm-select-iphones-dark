const COLORS = {
  desert: { name: "Titânio Deserto", hex: "#c9b29b", img: "assets/pro-desert.jpg" },
  natural: { name: "Titânio Natural", hex: "#b5b0a8", img: "assets/hero.jpg" },
  black: { name: "Titânio Preto", hex: "#3c3c3e", img: "assets/pro-black.jpg" },
  blue: { name: "Azul", hex: "#bcd3e6", img: "assets/blue.jpg" },
  pink: { name: "Rosa", hex: "#f2cfd3", img: "assets/pink.jpg" },
};

const PRODUCTS = [
  { id: "16-pro-max", name: "iPhone 16 Pro Max", line: "pro", tag: "Mais vendido", tagDark: true, colors: ["desert", "natural", "black"], storage: [["256 GB", 9999], ["512 GB", 11499], ["1 TB", 13499]] },
  { id: "16-pro", name: "iPhone 16 Pro", line: "pro", tag: "Novo", colors: ["black", "desert", "natural"], storage: [["128 GB", 8499], ["256 GB", 9299], ["512 GB", 10799]] },
  { id: "16-plus", name: "iPhone 16 Plus", line: "std", colors: ["pink", "blue"], storage: [["128 GB", 6999], ["256 GB", 7799], ["512 GB", 9299]] },
  { id: "16", name: "iPhone 16", line: "std", tag: "Novo", colors: ["blue", "pink"], storage: [["128 GB", 5999], ["256 GB", 6799], ["512 GB", 8299]] },
  { id: "15", name: "iPhone 15", line: "std", tag: "Melhor preço", colors: ["pink", "blue"], storage: [["128 GB", 4799], ["256 GB", 5499]] },
];

const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0, maximumFractionDigits: 2 });
const $ = (s, el = document) => el.querySelector(s);

/* ---------- Products ---------- */
const grid = $("#products");
grid.innerHTML = PRODUCTS.map((p) => {
  const c0 = COLORS[p.colors[0]];
  const [, price0] = p.storage[0];
  return `
  <article class="card reveal" data-line="${p.line}" data-id="${p.id}" data-color="${p.colors[0]}" data-storage="0">
    ${p.tag ? `<span class="card__tag ${p.tagDark ? "card__tag--dark" : ""}">${p.tag}</span>` : ""}
    <div class="card__media"><img src="${c0.img}" alt="${p.name} na cor ${c0.name}" loading="lazy" width="1024" height="1024" /></div>
    <h3>${p.name}</h3>
    <p class="card__colorname">${c0.name}</p>
    <div class="swatches" role="radiogroup" aria-label="Cor">
      ${p.colors.map((k, i) => `<button class="swatch ${i === 0 ? "is-active" : ""}" style="background:${COLORS[k].hex}" data-color="${k}" aria-label="${COLORS[k].name}" id="swatch-${p.id}-${k}"></button>`).join("")}
    </div>
    <div class="storage" role="radiogroup" aria-label="Armazenamento">
      ${p.storage.map(([s], i) => `<button class="${i === 0 ? "is-active" : ""}" data-idx="${i}" id="storage-${p.id}-${i}">${s}</button>`).join("")}
    </div>
    <div class="card__foot">
      <p class="price"><span class="price__value">${brl(price0)}</span><small class="price__inst">12x de ${brl(price0 / 12)}</small></p>
      <button class="btn btn--primary btn--sm add-btn" id="add-${p.id}">Comprar</button>
    </div>
  </article>`;
}).join("");

grid.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;
  const p = PRODUCTS.find((x) => x.id === card.dataset.id);

  const sw = e.target.closest(".swatch");
  if (sw) {
    const key = sw.dataset.color;
    card.dataset.color = key;
    card.querySelectorAll(".swatch").forEach((b) => b.classList.toggle("is-active", b === sw));
    $(".card__colorname", card).textContent = COLORS[key].name;
    const img = $(".card__media img", card);
    img.classList.add("is-swapping");
    setTimeout(() => { img.src = COLORS[key].img; img.alt = `${p.name} na cor ${COLORS[key].name}`; img.classList.remove("is-swapping"); }, 180);
    return;
  }

  const st = e.target.closest(".storage button");
  if (st) {
    card.dataset.storage = st.dataset.idx;
    card.querySelectorAll(".storage button").forEach((b) => b.classList.toggle("is-active", b === st));
    const price = p.storage[st.dataset.idx][1];
    $(".price__value", card).textContent = brl(price);
    $(".price__inst", card).textContent = `12x de ${brl(price / 12)}`;
    return;
  }

  if (e.target.closest(".add-btn")) {
    const [storage, price] = p.storage[card.dataset.storage];
    addToCart({ id: `${p.id}-${card.dataset.color}-${card.dataset.storage}`, name: p.name, color: COLORS[card.dataset.color].name, img: COLORS[card.dataset.color].img, storage, price });
  }
});

/* Filter tabs */
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-active", t === tab));
    const f = tab.dataset.filter;
    grid.querySelectorAll(".card").forEach((c) => c.classList.toggle("is-hidden", f !== "all" && c.dataset.line !== f));
  });
});

/* ---------- Cart ---------- */
let cart = JSON.parse(localStorage.getItem("jm-select-dark-cart") || "[]");
const drawer = $("#drawer"), overlay = $("#overlay"), countEl = $("#cart-count");

function saveCart() { localStorage.setItem("jm-select-dark-cart", JSON.stringify(cart)); renderCart(); }

function addToCart(item) {
  const found = cart.find((i) => i.id === item.id);
  found ? found.qty++ : cart.push({ ...item, qty: 1 });
  saveCart();
  countEl.classList.remove("bump"); void countEl.offsetWidth; countEl.classList.add("bump");
  toast(`${item.name} ${item.storage} adicionado à sacola`);
}

function renderCart() {
  const qty = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.qty * i.price, 0);
  countEl.textContent = qty;
  countEl.classList.toggle("is-visible", qty > 0);
  $("#cart-subtotal").textContent = brl(total);
  $("#cart-pix").textContent = brl(total * 0.9);
  $("#checkout-btn").disabled = qty === 0;
  $("#cart-items").innerHTML = cart.length
    ? cart.map((i) => `
      <div class="line" data-id="${i.id}">
        <img src="${i.img}" alt="" />
        <div>
          <strong>${i.name}</strong>
          <span>${i.color} · ${i.storage}</span>
          <div class="qty"><button data-act="dec" aria-label="Diminuir">−</button><output>${i.qty}</output><button data-act="inc" aria-label="Aumentar">+</button></div>
        </div>
        <div class="line__price">${brl(i.price * i.qty)}<button class="line__remove" data-act="del">Remover</button></div>
      </div>`).join("")
    : `<p class="drawer__empty">Sua sacola está vazia.</p>`;
}

$("#cart-items").addEventListener("click", (e) => {
  const act = e.target.dataset.act;
  if (!act) return;
  const id = e.target.closest(".line").dataset.id;
  const item = cart.find((i) => i.id === id);
  if (act === "inc") item.qty++;
  if (act === "dec") item.qty--;
  if (act === "del" || item.qty < 1) cart = cart.filter((i) => i.id !== id);
  saveCart();
});

function openCart() { overlay.hidden = false; requestAnimationFrame(() => overlay.classList.add("is-open")); drawer.classList.add("is-open"); drawer.setAttribute("aria-hidden", "false"); }
function closeCart() { overlay.classList.remove("is-open"); drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true"); setTimeout(() => (overlay.hidden = true), 350); }
$("#cart-open").addEventListener("click", openCart);
$("#cart-close").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => e.key === "Escape" && closeCart());
$("#checkout-btn").addEventListener("click", () => { cart = []; saveCart(); closeCart(); toast("Pedido recebido! Um especialista entrará em contato."); });
renderCart();

/* ---------- Trade-in ---------- */
const tradeModel = $("#trade-model"), battery = $("#trade-battery");
function updateTrade() {
  const base = +tradeModel.value;
  const cond = +document.querySelector('input[name="cond"]:checked').value;
  const bat = +battery.value;
  $("#battery-out").textContent = `${bat}%`;
  const value = Math.round((base * cond * (0.7 + (bat - 70) / 100)) / 10) * 10;
  $("#trade-value").textContent = brl(value);
}
$("#trade-form").addEventListener("input", updateTrade);
$("#trade-form").addEventListener("submit", (e) => e.preventDefault());
$("#trade-whatsapp").addEventListener("click", () => toast("Avaliação solicitada! Retornaremos em breve."));
updateTrade();

/* ---------- Newsletter ---------- */
$("#newsletter-form").addEventListener("submit", (e) => {
  e.preventDefault();
  $("#newsletter-msg").textContent = "Pronto! Você receberá nossas melhores ofertas.";
  e.target.reset();
});

/* ---------- UI ---------- */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-visible"), 2600);
}

const header = $("#header");
addEventListener("scroll", () => header.classList.toggle("is-scrolled", scrollY > 10), { passive: true });

const menuBtn = $("#menu-toggle"), nav = $("#nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  menuBtn.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", (e) => { if (e.target.tagName === "A") { nav.classList.remove("is-open"); menuBtn.setAttribute("aria-expanded", "false"); } });

const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 80}ms`; io.observe(el); });
