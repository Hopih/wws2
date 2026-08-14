const state = {
  query: "",
  status: "all",
  selectedSku: null,
};

const els = {
  tbody: document.querySelector("#rows"),
  empty: document.querySelector("#empty"),
  count: document.querySelector("#count"),
  search: document.querySelector("#search"),
  filter: document.querySelector("#status-filter"),
  overlay: document.querySelector("#overlay"),
  drawer: document.querySelector("#drawer"),
  card: document.querySelector("#card"),
};

function matches(product) {
  const q = state.query.trim().toLowerCase();
  const byQuery =
    !q ||
    product.sku.toLowerCase().includes(q) ||
    product.name.toLowerCase().includes(q);
  const byStatus = state.status === "all" || product.status === state.status;
  return byQuery && byStatus;
}

function badge(statusKey) {
  const item = STATUS[statusKey];
  return `<span class="badge ${item.tone}">${item.label}</span>`;
}

function renderTable() {
  const rows = PRODUCTS.filter(matches);
  els.count.textContent = `${rows.length} из ${PRODUCTS.length}`;
  els.tbody.innerHTML = rows
    .map(
      (p) => `
      <tr>
        <td class="sku" data-label="SKU">${p.sku}</td>
        <td class="name" data-label="Товар">${p.name}</td>
        <td class="cell" data-label="Ячейка">${p.cell}</td>
        <td data-label="Статус">${badge(p.status)}</td>
        <td data-label="">
          <button class="open-btn" data-open="${p.sku}">Открыть</button>
        </td>
      </tr>`
    )
    .join("");
  els.empty.hidden = rows.length > 0;
}

function openCard(sku) {
  const product = PRODUCTS.find((p) => p.sku === sku);
  if (!product) return;
  state.selectedSku = sku;
  els.card.innerHTML = `
    <div class="drawer-head">
      <div>
        <div class="sku">${product.sku}</div>
        <h2 style="margin:6px 0 8px">${product.name}</h2>
        ${badge(product.status)}
      </div>
      <button class="close" id="close-card" aria-label="Закрыть">×</button>
    </div>
    <dl class="kv">
      <dt>Ячейка</dt><dd>${product.cell}</dd>
      <dt>Зона</dt><dd>${product.zone}</dd>
      <dt>Размер</dt><dd>${product.size}</dd>
      <dt>Цвет</dt><dd>${product.color}</dd>
      <dt>Обновлено</dt><dd>${product.updated}</dd>
    </dl>
    <div class="qty">Остаток<br><b>${product.qty}</b> шт.</div>
  `;
  els.overlay.classList.add("open");
  els.drawer.classList.add("open");
  els.drawer.querySelector("#close-card").addEventListener("click", closeCard);
}

function closeCard() {
  state.selectedSku = null;
  els.overlay.classList.remove("open");
  els.drawer.classList.remove("open");
}

els.search.addEventListener("input", (e) => {
  state.query = e.target.value;
  renderTable();
});

els.filter.addEventListener("change", (e) => {
  state.status = e.target.value;
  renderTable();
});

els.tbody.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-open]");
  if (btn) openCard(btn.dataset.open);
});

els.overlay.addEventListener("click", closeCard);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCard();
});

renderTable();
