const baseUrl = "https://ecommerce.routemisr.com";
const tokenKey = "userToken";
const userKey = "userData";

function getToken() {
  return localStorage.getItem(tokenKey);
}

function saveToken(token) {
  localStorage.setItem(tokenKey, token);
}

function saveUser(user) {
  if (user) {
    localStorage.setItem(userKey, JSON.stringify(user));
  }
}

function getUser() {
  try {
    const saved = localStorage.getItem(userKey);
    return saved ? JSON.parse(saved) : null;
  } catch (err) {
    return null;
  }
}

function clearAuth() {
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(userKey);
}

function isLoggedIn() {
  return !!getToken();
}

async function apiRequest(path, options = {}) {
  const method = options.method || "GET";
  const body = options.body || null;
  const needsAuth = options.auth || false;
  const headers = {};

  if (body) {
    headers["Content-Type"] = "application/json";
  }

  if (needsAuth) {
    const token = getToken();
    if (!token) {
      const err = new Error("Please sign in first to continue.");
      err.status = 401;
      throw err;
    }
    headers.token = token;
  }

  try {
    const res = await fetch(baseUrl + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const msg = (data.errors && data.errors.msg) || data.message || "Something went wrong. Please try again.";
      const err = new Error(msg);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    return data;
  } catch (err) {
    if (err.name === "TypeError") {
      throw new Error("Network error. Check your connection and try again.");
    }
    throw err;
  }
}

function safeText(str) {
  const el = document.createElement("div");
  el.textContent = str == null ? "" : String(str);
  return el.innerHTML;
}

function showToast(message, type = "success") {
  let holder = document.getElementById("toastContainer");
  if (!holder) {
    holder = document.createElement("div");
    holder.id = "toastContainer";
    holder.className = "toast-container position-fixed bottom-0 end-0 p-3";
    document.body.appendChild(holder);
  }

  let bgClass = "text-bg-dark";
  let iconClass = "bi-check-circle-fill text-success";
  let closeClass = "btn-close-white";

  if (type === "danger") {
    bgClass = "text-bg-danger";
    iconClass = "bi-exclamation-triangle-fill";
  } else if (type === "warning") {
    bgClass = "text-bg-warning";
    iconClass = "bi-info-circle-fill";
    closeClass = "";
  }

  const toastEl = document.createElement("div");
  toastEl.className = `toast align-items-center ${bgClass} border-0 rounded-3 shadow`;
  toastEl.setAttribute("role", "alert");
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body d-flex align-items-center gap-2">
        <i class="bi ${iconClass}"></i>
        <span>${safeText(message)}</span>
      </div>
      <button type="button" class="btn-close ${closeClass} me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;

  holder.appendChild(toastEl);
  const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
  toast.show();
  toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
}

function toggleBtnLoading(btn, loading, text = "Loading...") {
  if (!btn) return;

  if (loading) {
    btn.dataset.prevHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" role="status"></span>${text}`;
  } else {
    btn.disabled = false;
    if (btn.dataset.prevHtml) {
      btn.innerHTML = btn.dataset.prevHtml;
    }
  }
}

function updateCartBadge(count) {
  const badge = document.getElementById("cartBadge");
  if (badge) {
    badge.textContent = Number(count) || 0;
  }
}

async function refreshCartCount() {
  if (!isLoggedIn()) {
    updateCartBadge(0);
    return;
  }

  try {
    const data = await apiRequest("/api/v1/cart", { auth: true });
    updateCartBadge(data.numOfCartItems || 0);
  } catch (err) {
    if (err.status === 401) {
      clearAuth();
    }
    updateCartBadge(0);
  }
}

function setupNavbar() {
  const signedIn = isLoggedIn();
  const user = getUser();

  document.querySelectorAll(".nav-guest-only").forEach((el) => {
    el.classList.toggle("d-none", signedIn);
  });

  document.querySelectorAll(".nav-auth-only").forEach((el) => {
    el.classList.toggle("d-none", !signedIn);
  });

  const userNameEl = document.getElementById("navUserName");
  if (userNameEl && user && user.name) {
    userNameEl.textContent = `Hi, ${user.name.split(" ")[0]}`;
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      clearAuth();
      updateCartBadge(0);
      showToast("Logged out successfully.");
      setTimeout(() => {
        window.location.href = "signin.html";
      }, 600);
    });
  }

  refreshCartCount();
}

document.addEventListener("DOMContentLoaded", setupNavbar);
