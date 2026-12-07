const detailsLoader = document.getElementById("detailsLoader");
const detailsError = document.getElementById("detailsError");
const detailsErrorText = document.getElementById("detailsErrorText");
const detailsSection = document.getElementById("detailsContent");

async function loadDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  if (!id) {
    showError("No product ID found in URL.");
    return;
  }

  try {
    const res = await apiRequest(`/api/v1/products/${encodeURIComponent(id)}`);
    if (!res.data) {
      showError("Product not found.");
      return;
    }
    renderDetails(res.data);
  } catch (err) {
    showError(err.message);
  } finally {
    detailsLoader.classList.add("d-none");
  }
}

function showError(msg) {
  detailsLoader.classList.add("d-none");
  detailsErrorText.textContent = msg;
  detailsError.classList.remove("d-none");
}

function renderDetails(product) {
  const id = product._id || product.id;
  const photos = [...new Set([product.imageCover, ...(product.images || [])].filter(Boolean))];
  const price = Number(product.price || 0);
  const salePrice = product.priceAfterDiscount ? Number(product.priceAfterDiscount) : null;

  document.title = `${product.title} - Looma`;

  detailsSection.innerHTML = `
    <div class="row g-4 align-items-start">
      <div class="col-md-5">
        <div class="details-main-img mb-3">
          <img id="mainProductImg" src="${safeText(photos[0])}" alt="${safeText(product.title)}" />
        </div>
        ${
          photos.length > 1
            ? `<div class="d-flex flex-wrap gap-2" id="thumbGallery">
                ${photos
                  .map(
                    (src, i) => `
                    <button type="button" class="details-thumb ${i === 0 ? "active" : ""}" data-img="${safeText(src)}">
                      <img src="${safeText(src)}" alt="Photo ${i + 1}" />
                    </button>
                  `
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>

      <div class="col-md-7">
        <div class="d-flex flex-wrap gap-2 mb-2">
          <span class="product-category-tag">${safeText((product.category && product.category.name) || "General")}</span>
          ${
            product.brand && product.brand.name
              ? `<span class="badge text-bg-light border text-dark rounded-pill px-3 py-2">${safeText(product.brand.name)}</span>`
              : ""
          }
        </div>

        <h1 class="h3 fw-bold mb-2">${safeText(product.title)}</h1>

        <div class="d-flex align-items-center gap-3 mb-3 small text-secondary">
          <span class="rating-chip"><i class="bi bi-star-fill"></i> ${safeText(product.ratingsAverage || "4.5")}</span>
          <span>(${safeText(product.ratingsQuantity || 0)} reviews)</span>
          ${product.sold ? `<span>${Number(product.sold).toLocaleString()} sold</span>` : ""}
        </div>

        <div class="mb-4">
          ${
            salePrice
              ? `<span class="fs-3 fw-bold brand-font me-2" style="color: var(--accent);">EGP ${salePrice.toLocaleString()}</span>
                 <span class="text-secondary text-decoration-line-through">EGP ${price.toLocaleString()}</span>`
              : `<span class="fs-3 fw-bold brand-font" style="color: var(--accent);">EGP ${price.toLocaleString()}</span>`
          }
        </div>

        <p class="text-secondary mb-4" style="line-height: 1.7;">
          ${safeText(product.description || "No description available.")}
        </p>

        <div class="d-flex flex-wrap gap-2">
          <button id="detailsAddToCartBtn" type="button" class="btn btn-accent px-4 py-2">
            <i class="bi bi-bag-plus me-2"></i>Add to Cart
          </button>
          <a href="cart.html" class="btn btn-outline-ink px-4 py-2">View Cart</a>
        </div>
      </div>
    </div>
  `;

  detailsSection.classList.remove("d-none");

  const gallery = document.getElementById("thumbGallery");
  const mainImg = document.getElementById("mainProductImg");
  if (gallery && mainImg) {
    gallery.addEventListener("click", (e) => {
      const thumb = e.target.closest(".details-thumb");
      if (!thumb) return;
      mainImg.src = thumb.dataset.img;
      gallery.querySelectorAll(".details-thumb").forEach((el) => {
        el.classList.toggle("active", el === thumb);
      });
    });
  }

  const addBtn = document.getElementById("detailsAddToCartBtn");
  if (addBtn) {
    addBtn.addEventListener("click", async () => {
      if (!isLoggedIn()) {
        showToast("Please sign in first to add items to your cart.", "warning");
        setTimeout(() => {
          window.location.href = "signin.html";
        }, 900);
        return;
      }

      try {
        toggleBtnLoading(addBtn, true, "Adding...");
        const res = await apiRequest("/api/v1/cart", {
          method: "POST",
          body: { productId: id },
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
        toggleBtnLoading(addBtn, false);
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", loadDetails);
