let productsList = [];
let selectedCategory = "all";
let searchText = "";

const grid = document.getElementById("productsGrid");
const loader = document.getElementById("productsLoader");
const errorBox = document.getElementById("productsError");
const errorText = document.getElementById("productsErrorText");
const emptyBox = document.getElementById("productsEmpty");
const countLabel = document.getElementById("productsCount");
const categoryBar = document.getElementById("categoryPills");
const searchBox = document.getElementById("searchInput");

async function fetchProducts() {
  loader.classList.remove("d-none");
  errorBox.classList.add("d-none");
  errorBox.classList.remove("d-flex");
  emptyBox.classList.add("d-none");
  grid.innerHTML = "";

  try {
    const res = await apiRequest("/api/v1/products");
    productsList = res.data || [];
    buildCategories(productsList);
    filterAndRender();
  } catch (err) {
    errorText.textContent = err.message;
    errorBox.classList.remove("d-none");
    errorBox.classList.add("d-flex");
  } finally {
    loader.classList.add("d-none");
  }
}

function buildCategories(items) {
  const names = [...new Set(items.map((p) => p.category && p.category.name).filter(Boolean))];
  const buttons = [
    `<button type="button" class="cat-pill ${selectedCategory === "all" ? "active" : ""}" data-category="all">All Products</button>`,
    ...names.map(
      (name) =>
        `<button type="button" class="cat-pill ${selectedCategory === name ? "active" : ""}" data-category="${safeText(name)}">${safeText(name)}</button>`
    ),
  ];
  categoryBar.innerHTML = buttons.join("");
}

function filterAndRender() {
  const q = searchText.trim().toLowerCase();

  const matches = productsList.filter((item) => {
    const catName = item.category ? item.category.name : "";
    const brandName = item.brand ? item.brand.name : "";
    const inCategory = selectedCategory === "all" || catName === selectedCategory;
    const inSearch =
      !q ||
      (item.title && item.title.toLowerCase().includes(q)) ||
      brandName.toLowerCase().includes(q) ||
      catName.toLowerCase().includes(q);
    return inCategory && inSearch;
  });

  countLabel.textContent = `Showing ${matches.length} of ${productsList.length} products`;

  if (!matches.length) {
    grid.innerHTML = "";
    emptyBox.classList.remove("d-none");
    return;
  }

  emptyBox.classList.add("d-none");
  renderCards(matches);
}

function renderCards(items) {
  grid.innerHTML = items
    .map((item) => {
      const id = item._id || item.id;
      const cat = (item.category && item.category.name) || "General";
      const price = Number(item.price || 0).toLocaleString();
      const rating = item.ratingsAverage || "4.5";

      return `
        <div class="col">
          <article class="product-card">
            <a href="details.html?id=${encodeURIComponent(id)}" class="product-img-wrap">
              <img src="${safeText(item.imageCover)}" alt="${safeText(item.title)}" loading="lazy" />
            </a>
            <div class="p-3 d-flex flex-column flex-grow-1">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="product-category-tag">${safeText(cat)}</span>
                <span class="rating-chip"><i class="bi bi-star-fill"></i> ${safeText(rating)}</span>
              </div>
              <a href="details.html?id=${encodeURIComponent(id)}" class="product-title mb-3">${safeText(item.title)}</a>
              <div class="mt-auto d-flex justify-content-between align-items-center gap-2">
                <span class="product-price">EGP ${price}</span>
                <button type="button" class="btn btn-accent btn-sm px-3 add-to-cart-btn" data-product-id="${safeText(id)}">
                  <i class="bi bi-bag-plus me-1"></i>Add
                </button>
              </div>
            </div>
          </article>
        </div>
      `;
    })
    .join("");
}

async function addProductToCart(productId, btn) {
  if (!isLoggedIn()) {
    showToast("Please sign in first to add items to your cart.", "warning");
    setTimeout(() => {
      window.location.href = "signin.html";
    }, 900);
    return;
  }

  try {
    toggleBtnLoading(btn, true, "Adding...");
    const res = await apiRequest("/api/v1/cart", {
      method: "POST",
      body: { productId },
      auth: true,
    });
    updateCartBadge(res.numOfCartItems);
    showToast(res.message || "Added to cart!");
  } catch (err) {
    if (err.status === 401) {
      clearAuth();
      showToast("Session expired. Please sign in again.", "danger");
      setTimeout(() => {
        window.location.href = "signin.html";
      }, 900);
    } else {
      showToast(err.message, "danger");
    }
  } finally {
    toggleBtnLoading(btn, false);
  }
}

document.addEventListener("DOMContentLoaded", () => {
    if (!isLoggedIn()) {
    window.location.href = "signin.html";
    return;
  }
  fetchProducts();

  categoryBar.addEventListener("click", (e) => {
    const pill = e.target.closest(".cat-pill");
    if (!pill) return;

    selectedCategory = pill.dataset.category;
    categoryBar.querySelectorAll(".cat-pill").forEach((btn) => {
      btn.classList.toggle("active", btn === pill);
    });
    filterAndRender();
  });

  searchBox.addEventListener("input", (e) => {
    searchText = e.target.value;
    filterAndRender();
  });

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".add-to-cart-btn");
    if (!btn) return;
    addProductToCart(btn.dataset.productId, btn);
  });

  const retryBtn = document.getElementById("retryProductsBtn");
  if (retryBtn) retryBtn.addEventListener("click", fetchProducts);

  const resetBtn = document.getElementById("resetFiltersBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      selectedCategory = "all";
      searchText = "";
      searchBox.value = "";
      buildCategories(productsList);
      filterAndRender();
    });
  }
});
