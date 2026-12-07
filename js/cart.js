if (!isLoggedIn()) {
  window.location.replace("signin.html");
}

const cartLoader = document.getElementById("cartLoader");
const cartError = document.getElementById("cartError");
const cartErrorText = document.getElementById("cartErrorText");
const emptyCart = document.getElementById("emptyCartState");
const cartWrapper = document.getElementById("cartContent");
const cartList = document.getElementById("cartItemsList");
const clearBtn = document.getElementById("clearCartBtn");
const summaryCount = document.getElementById("summaryItemCount");
const summaryTotal = document.getElementById("summaryTotalPrice");
const subtitle = document.getElementById("cartHeaderSubtitle");

async function loadCart() {
  cartLoader.classList.remove("d-none");
  cartError.classList.add("d-none");
  cartError.classList.remove("d-flex");
  emptyCart.classList.add("d-none");
  cartWrapper.classList.add("d-none");

  try {
    const res = await apiRequest("/api/v1/cart", { auth: true });
    renderCart(res);
  } catch (err) {
    if (err.status === 404) {
      showEmptyCart();
    } else if (err.status === 401) {
      clearAuth();
      window.location.replace("signin.html");
    } else {
      cartErrorText.textContent = err.message;
      cartError.classList.remove("d-none");
      cartError.classList.add("d-flex");
    }
  } finally {
    cartLoader.classList.add("d-none");
  }
}

function showEmptyCart() {
  cartWrapper.classList.add("d-none");
  clearBtn.classList.add("d-none");
  emptyCart.classList.remove("d-none");
  subtitle.textContent = "You have 0 items in your cart.";
  updateCartBadge(0);
}

function renderCart(res) {
  const items = (res && res.data && res.data.products) || [];
  const total = Number((res && res.data && res.data.totalCartPrice) || 0);
  const count = Number(res && res.numOfCartItems != null ? res.numOfCartItems : items.length);

  updateCartBadge(count);

  if (!items.length) {
    showEmptyCart();
    return;
  }

  emptyCart.classList.add("d-none");
  cartWrapper.classList.remove("d-none");
  clearBtn.classList.remove("d-none");

  summaryCount.textContent = count;
  summaryTotal.textContent = `EGP ${total.toLocaleString()}`;
  subtitle.textContent = `You have ${count} ${count === 1 ? "item" : "items"} in your cart.`;

  cartList.innerHTML = items
    .map((entry) => {
      const product = entry.product || {};
      const id = product._id || product.id;
      const unitPrice = Number(entry.price || 0);
      const qty = Number(entry.count || 1);
      const subtotal = unitPrice * qty;
      const cat = (product.category && product.category.name) || "Product";

      return `
        <article class="cart-item-card" data-item-id="${safeText(id)}">
          <div class="d-flex flex-column flex-sm-row gap-3 align-items-sm-center">
            <a href="details.html?id=${encodeURIComponent(id)}">
              <img src="${safeText(product.imageCover)}" alt="${safeText(product.title)}" class="cart-item-img" />
            </a>

            <div class="flex-grow-1">
              <div class="d-flex justify-content-between align-items-start gap-2">
                <div>
                  <span class="product-category-tag mb-1">${safeText(cat)}</span>
                  <h3 class="h6 fw-bold mb-1">
                    <a href="details.html?id=${encodeURIComponent(id)}" class="text-decoration-none text-dark">${safeText(product.title)}</a>
                  </h3>
                  <div class="small text-secondary">EGP ${unitPrice.toLocaleString()} each</div>
                </div>

                <button type="button" class="btn btn-sm btn-outline-danger border-0 remove-item-btn" data-product-id="${safeText(id)}" title="Remove item" aria-label="Remove item">
                  <i class="bi bi-trash3"></i>
                </button>
              </div>

              <div class="d-flex justify-content-between align-items-center mt-3">
                <div class="qty-stepper">
                  <button type="button" class="qty-btn" data-action="dec" data-product-id="${safeText(id)}" data-count="${qty}" aria-label="Decrease quantity">-</button>
                  <span>${qty}</span>
                  <button type="button" class="qty-btn" data-action="inc" data-product-id="${safeText(id)}" data-count="${qty}" aria-label="Increase quantity">+</button>
                </div>

                <span class="fw-bold brand-font">EGP ${subtotal.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function setRowLoading(productId, busy) {
  const row = cartList.querySelector(`[data-item-id="${productId}"]`);
  if (!row) return;
  row.style.opacity = busy ? "0.6" : "1";
  row.querySelectorAll("button").forEach((b) => {
    b.disabled = busy;
  });
}

async function changeQty(productId, nextCount) {
  if (nextCount < 1) {
    await deleteItem(productId);
    return;
  }

  setRowLoading(productId, true);

  try {
    const res = await apiRequest(`/api/v1/cart/${encodeURIComponent(productId)}`, {
      method: "PUT",
      body: { count: String(nextCount) },
      auth: true,
    });
    renderCart(res);
    showToast("Quantity updated.");
  } catch (err) {
    onCartError(err);
    setRowLoading(productId, false);
  }
}

async function deleteItem(productId) {
  setRowLoading(productId, true);

  try {
    const res = await apiRequest(`/api/v1/cart/${encodeURIComponent(productId)}`, {
      method: "DELETE",
      auth: true,
    });
    renderCart(res);
    showToast("Item removed.");
  } catch (err) {
    onCartError(err);
    setRowLoading(productId, false);
  }
}

async function clearAllItems() {
  try {
    toggleBtnLoading(clearBtn, true, "Clearing...");
    await apiRequest("/api/v1/cart", { method: "DELETE", auth: true });
    showEmptyCart();
    showToast("Cart cleared.");
  } catch (err) {
    onCartError(err);
  } finally {
    toggleBtnLoading(clearBtn, false);
  }
}

function onCartError(err) {
  if (err.status === 401) {
    clearAuth();
    showToast("Session expired. Please sign in again.", "danger");
    setTimeout(() => {
      window.location.replace("signin.html");
    }, 800);
  } else {
    showToast(err.message, "danger");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadCart();

  cartList.addEventListener("click", (e) => {
    const qtyBtn = e.target.closest(".qty-btn");
    if (qtyBtn) {
      const id = qtyBtn.dataset.productId;
      const current = Number(qtyBtn.dataset.count);
      const next = qtyBtn.dataset.action === "inc" ? current + 1 : current - 1;
      changeQty(id, next);
      return;
    }

    const delBtn = e.target.closest(".remove-item-btn");
    if (delBtn) {
      deleteItem(delBtn.dataset.productId);
    }
  });

  clearBtn.addEventListener("click", clearAllItems);

  const retryBtn = document.getElementById("retryCartBtn");
  if (retryBtn) retryBtn.addEventListener("click", loadCart);
});
