const STORAGE_KEYS = {
  vinyls: "vinisite_vinyls_v1",
  orders: "vinisite_orders_v1"
};

const POP_COLORS = ["#FF5A1F", "#FFB703", "#188FA7", "#FF70A6"];

function loadState() {
  const savedVinyls = localStorage.getItem(STORAGE_KEYS.vinyls);
  const savedOrders = localStorage.getItem(STORAGE_KEYS.orders);

  return {
    vinyls: savedVinyls ? JSON.parse(savedVinyls) : structuredClone(INITIAL_VINYLS),
    apiVinyls: [],
    usingApiResults: false,
    orders: savedOrders ? JSON.parse(savedOrders) : structuredClone(INITIAL_ORDERS),
    selectedVinylId: null
  };
}

const state = loadState();
state.selectedVinylId = state.vinyls[0]?.id || null;

function saveState() {
  localStorage.setItem(STORAGE_KEYS.vinyls, JSON.stringify(state.vinyls));
  localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(state.orders));
}

function formatMoney(amount) {
  return `$${Number(amount).toLocaleString("es-MX", { minimumFractionDigits: 2 })} MXN`;
}

function getAllAvailableVinyls() {
  const map = new Map();
  state.vinyls.forEach((v) => map.set(v.id, v));
  state.apiVinyls.forEach((v) => {
    if (!map.has(v.id)) map.set(v.id, v);
  });
  return [...map.values()];
}

/* NAVEGACIÓN ENTRE 4 PANTALLAS */
function navigateTo(viewName) {
  const sections = document.querySelectorAll(".view-section");
  const navButtons = document.querySelectorAll(".nav-btn");

  sections.forEach((sec) => {
    sec.classList.toggle("is-visible", sec.id === `view-${viewName}`);
  });

  navButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.nav === viewName);
  });

  if (viewName === "home") renderDashboard();
  if (viewName === "catalog") renderCatalog();
  if (viewName === "detail") renderDetail();
  if (viewName === "orders") renderOrders();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* PANTALLA 1: DASHBOARD */
function renderDashboard() {
  const totalTitles = state.vinyls.length;
  const totalStock = state.vinyls.reduce((acc, item) => acc + item.stock, 0);
  const totalOrders = state.orders.length;

  document.getElementById("stat-titles").textContent = totalTitles;
  document.getElementById("stat-stock").textContent = totalStock;
  document.getElementById("stat-orders").textContent = totalOrders;

  const featured = state.vinyls.filter((v) => v.featured);
  const featuredGrid = document.getElementById("featured-grid");
  featuredGrid.innerHTML = featured.map((vinyl) => createVinylCardHTML(vinyl)).join("");
}

/* PANTALLA 2: CATÁLOGO, BÚSQUEDA LOCAL Y BÚSQUEDA EN VIVO CON API */
function getActiveSourceList() {
  return state.usingApiResults ? state.apiVinyls : state.vinyls;
}

function populateGenreFilter() {
  const genreSelect = document.getElementById("genre-filter");
  const currentValue = genreSelect.value;
  const source = getActiveSourceList();
  const genres = [...new Set(source.map((v) => v.genre).filter(Boolean))];

  genreSelect.innerHTML = `<option value="all">Todos los géneros</option>`;
  genres.forEach((genre) => {
    const opt = document.createElement("option");
    opt.value = genre;
    opt.textContent = genre;
    genreSelect.appendChild(opt);
  });

  if (genres.includes(currentValue)) {
    genreSelect.value = currentValue;
  }
}

function renderCatalog() {
  populateGenreFilter();

  const source = getActiveSourceList();
  const query = document.getElementById("search-input").value.trim().toLowerCase();
  const selectedGenre = document.getElementById("genre-filter").value;
  const selectedFormat = document.getElementById("format-filter").value;

  const filtered = source.filter((vinyl) => {
    const matchesText =
      !state.usingApiResults
        ? vinyl.title.toLowerCase().includes(query) ||
          vinyl.artist.toLowerCase().includes(query)
        : true;
    const matchesGenre = selectedGenre === "all" || vinyl.genre === selectedGenre;
    const matchesFormat = selectedFormat === "all" || vinyl.format === selectedFormat;
    return matchesText && matchesGenre && matchesFormat;
  });

  const grid = document.getElementById("catalog-grid");
  if (filtered.length === 0) {
    grid.innerHTML = `<p>No encontramos vinilos con esos filtros. Prueba otro término o presiona "Buscar en API".</p>`;
    return;
  }

  grid.innerHTML = filtered.map((vinyl) => createVinylCardHTML(vinyl)).join("");
}

function searchItunesJsonp(term) {
  return new Promise((resolve, reject) => {
    const callbackName = `vinisiteItunesCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement("script");
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=album&limit=12&callback=${callbackName}`;

    const cleanup = () => {
      delete window[callbackName];
      if (script.parentNode) script.parentNode.removeChild(script);
    };

    const timeoutId = setTimeout(() => {
      cleanup();
      reject(new Error("Tiempo de espera agotado al consultar iTunes"));
    }, 10000);

    window[callbackName] = (data) => {
      clearTimeout(timeoutId);
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      clearTimeout(timeoutId);
      cleanup();
      reject(new Error("No se pudo cargar la respuesta de iTunes"));
    };

    script.src = url;
    document.body.appendChild(script);
  });
}

async function handleApiSearch() {
  const searchInput = document.getElementById("search-input");
  const apiStatus = document.getElementById("api-status");
  const apiBtn = document.getElementById("api-search-btn");
  const term = searchInput.value.trim();

  if (!term) {
    apiStatus.textContent = "Escribe el nombre de un artista, género o álbum antes de buscar en la API.";
    searchInput.focus();
    return;
  }

  apiBtn.disabled = true;
  apiBtn.textContent = "Buscando...";
  apiStatus.textContent = `Consultando catálogo externo para "${term}"...`;

  try {
    const data = await searchItunesJsonp(term);

    const results = (data.results || []).map((item, idx) => ({
      id: `api-${item.collectionId || `${term}-${idx}`}`,
      title: item.collectionName || "Álbum sin título",
      artist: item.artistName || "Artista vario",
      genre: item.primaryGenreName || "Música",
      format: item.trackCount && item.trackCount <= 6 ? "EP" : "LP",
      year: item.releaseDate ? new Date(item.releaseDate).getFullYear() : 1985,
      price:
        item.collectionPrice && item.collectionPrice > 0
          ? Math.max(250, Math.round(item.collectionPrice * 32))
          : 490,
      stock: 5,
      color: POP_COLORS[idx % POP_COLORS.length],
      coverUrl: item.artworkUrl100
        ? item.artworkUrl100.replace("100x100", "300x300")
        : "",
      featured: false,
      notes: `Álbum obtenido en vivo desde iTunes Search API (${item.country || "Catálogo global"}) y adaptado al puesto Vinisite.`
    }));

    state.apiVinyls = results;
    state.usingApiResults = true;
    document.getElementById("genre-filter").value = "all";
    document.getElementById("format-filter").value = "all";

    apiStatus.textContent = `Se encontraron ${results.length} álbumes en vivo para "${term}". Puedes ver su detalle o apartarlos.`;
    renderCatalog();
  } catch (error) {
    console.error("Error al consultar API:", error);
    state.usingApiResults = false;
    apiStatus.textContent = `No fue posible conectar con la API (${error.message}). Se mantiene el catálogo local como respaldo.`;
    renderCatalog();
  } finally {
    apiBtn.disabled = false;
    apiBtn.textContent = "Buscar en API";
  }
}

function restoreLocalCatalog() {
  state.usingApiResults = false;
  document.getElementById("search-input").value = "";
  document.getElementById("genre-filter").value = "all";
  document.getElementById("format-filter").value = "all";
  document.getElementById("api-status").textContent =
    'Mostrando catálogo local del puesto. Escribe un término y presiona "Buscar en API" para consultar álbumes reales.';
  renderCatalog();
}

function createVinylCardHTML(vinyl) {
  const coverContent = vinyl.coverUrl
    ? `<img src="${vinyl.coverUrl}" alt="Portada de ${vinyl.title}" />`
    : `<span>${vinyl.genre}</span>`;

  return `
    <article class="vinyl-card">
      <div>
        <div class="vinyl-cover" style="background-color: ${vinyl.color};">
          ${coverContent}
          <span class="format-pill">${vinyl.format}</span>
        </div>
        <div class="vinyl-body">
          <h3 class="vinyl-title">${vinyl.title}</h3>
          <p class="vinyl-artist">${vinyl.artist} (${vinyl.year})</p>
          <div class="vinyl-meta">
            <span>${formatMoney(vinyl.price)}</span>
            <span>Stock: ${vinyl.stock}</span>
          </div>
        </div>
      </div>
      <div class="vinyl-body" style="padding-top: 0;">
        <button
          type="button"
          class="btn btn-secondary btn-small btn-full"
          onclick="openVinylDetail('${vinyl.id}')"
        >
          Ver detalle y apartar
        </button>
      </div>
    </article>
  `;
}

/* PANTALLA 3: DETALLE Y FORMULARIO */
function openVinylDetail(vinylId) {
  state.selectedVinylId = vinylId;
  document.getElementById("form-feedback").textContent = "";
  navigateTo("detail");
}

function getSelectedVinyl() {
  const all = getAllAvailableVinyls();
  return all.find((v) => v.id === state.selectedVinylId) || state.vinyls[0];
}

function renderDetail() {
  const vinyl = getSelectedVinyl();
  if (!vinyl) return;

  const bannerMedia = vinyl.coverUrl
    ? `<img src="${vinyl.coverUrl}" alt="Portada de ${vinyl.title}" />`
    : `<div class="detail-disc-mini">${vinyl.format}</div>`;

  const detailCard = document.getElementById("vinyl-detail-card");
  detailCard.innerHTML = `
    <div class="detail-banner" style="background-color: ${vinyl.color};">
      ${bannerMedia}
    </div>
    <h3>${vinyl.title}</h3>
    <p><strong>Artista:</strong> ${vinyl.artist}</p>
    <p><strong>Género:</strong> ${vinyl.genre} • <strong>Año:</strong> ${vinyl.year}</p>
    <p><strong>Disponibles:</strong> ${vinyl.stock} unidades</p>
    <p><strong>Precio unitario:</strong> ${formatMoney(vinyl.price)}</p>
    <p>${vinyl.notes}</p>
  `;

  const qtyInput = document.getElementById("quantity-input");
  qtyInput.max = Math.max(1, vinyl.stock);
  if (Number(qtyInput.value) < 1) qtyInput.value = 1;
  if (Number(qtyInput.value) > qtyInput.max) qtyInput.value = qtyInput.max;

  updateEstimatedTotal();
}

function updateEstimatedTotal() {
  const vinyl = getSelectedVinyl();
  const qty = Math.max(1, Number(document.getElementById("quantity-input").value) || 1);
  const total = vinyl ? vinyl.price * qty : 0;
  document.getElementById("estimated-total").textContent = formatMoney(total);
}

function handleReservationSubmit(event) {
  event.preventDefault();
  const feedback = document.getElementById("form-feedback");
  const vinyl = getSelectedVinyl();

  const buyerName = document.getElementById("buyer-name").value.trim();
  const buyerContact = document.getElementById("buyer-contact").value.trim();
  const quantity = Number(document.getElementById("quantity-input").value);
  const pickupMode = document.getElementById("pickup-mode").value;

  if (!vinyl) return;

  if (!buyerName || !buyerContact) {
    feedback.style.color = "#b81d13";
    feedback.textContent = "Por favor completa tu nombre y correo o teléfono.";
    return;
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > vinyl.stock) {
    feedback.style.color = "#b81d13";
    feedback.textContent = `Ingresa una cantidad válida entre 1 y ${vinyl.stock}.`;
    return;
  }

  vinyl.stock -= quantity;

  // Si el disco venía de la API y aún no estaba en state.vinyls, lo incorporamos para persistir su stock
  const existsInLocal = state.vinyls.some((item) => item.id === vinyl.id);
  if (!existsInLocal) {
    state.vinyls.push({ ...vinyl });
  }

  const newOrder = {
    id: `APT-${Math.floor(100 + Math.random() * 900)}`,
    vinylId: vinyl.id,
    vinylTitle: vinyl.title,
    artist: vinyl.artist,
    buyerName,
    buyerContact,
    quantity,
    pickupMode,
    total: vinyl.price * quantity,
    status: "Apartado registrado"
  };

  state.orders.unshift(newOrder);
  saveState();
  renderDetail();

  event.target.reset();
  document.getElementById("quantity-input").value = 1;
  updateEstimatedTotal();

  feedback.style.color = "#0f6d5c";
  feedback.textContent = `¡Listo! Apartado ${newOrder.id} registrado para ${vinyl.title}.`;
}

/* PANTALLA 4: HISTORIAL */
function renderOrders() {
  const container = document.getElementById("orders-list");
  if (state.orders.length === 0) {
    container.innerHTML = `<p>Aún no hay apartados registrados.</p>`;
    return;
  }

  container.innerHTML = state.orders
    .map(
      (order) => `
      <article class="order-card">
        <div>
          <span class="order-badge">${order.id} • ${order.status}</span>
          <h3 style="margin: 0.45rem 0 0.2rem;">${order.vinylTitle} — ${order.artist}</h3>
          <p style="margin: 0;">Cliente: <strong>${order.buyerName}</strong> (${order.buyerContact})</p>
          <p style="margin: 0.15rem 0 0; font-size: 0.9rem;">
            Cantidad: ${order.quantity} • Entrega: ${order.pickupMode}
          </p>
        </div>
        <div style="text-align: right;">
          <strong style="font-size: 1.2rem;">${formatMoney(order.total)}</strong>
        </div>
      </article>
    `
    )
    .join("");
}

function resetDemoData() {
  localStorage.removeItem(STORAGE_KEYS.vinyls);
  localStorage.removeItem(STORAGE_KEYS.orders);
  state.vinyls = structuredClone(INITIAL_VINYLS);
  state.apiVinyls = [];
  state.usingApiResults = false;
  state.orders = structuredClone(INITIAL_ORDERS);
  state.selectedVinylId = state.vinyls[0]?.id || null;
  saveState();
  renderOrders();
  renderDashboard();
}

/* EVENTOS INICIALES */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", () => navigateTo(el.dataset.nav));
  });

  document.getElementById("search-input").addEventListener("input", () => {
    if (!state.usingApiResults) renderCatalog();
  });
  document.getElementById("search-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleApiSearch();
    }
  });
  document.getElementById("api-search-btn").addEventListener("click", handleApiSearch);
  document.getElementById("restore-local-btn").addEventListener("click", restoreLocalCatalog);
  document.getElementById("genre-filter").addEventListener("change", renderCatalog);
  document.getElementById("format-filter").addEventListener("change", renderCatalog);
  document.getElementById("quantity-input").addEventListener("input", updateEstimatedTotal);
  document.getElementById("reservation-form").addEventListener("submit", handleReservationSubmit);
  document.getElementById("reset-demo-btn").addEventListener("click", resetDemoData);

  renderDashboard();
});
