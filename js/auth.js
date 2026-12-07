function showFormAlert(msg) {
  const box = document.getElementById("formAlert");
  if (!box) return;
  box.textContent = msg;
  box.classList.remove("d-none");
}

function clearFormAlert() {
  const box = document.getElementById("formAlert");
  if (!box) return;
  box.classList.add("d-none");
  box.textContent = "";
}

function handleSignup() {
  const form = document.getElementById("signupForm");
  const btn = document.getElementById("signupSubmitBtn");
  if (!form || !btn) return;

  const validator = bindValidation(form, btn);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFormAlert();
    if (!validator.validateAll()) return;

    const body = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      password: form.password.value,
      rePassword: form.rePassword.value,
    };

    try {
      toggleBtnLoading(btn, true, "Creating account...");
      await apiRequest("/api/v1/auth/signup", { method: "POST", body });
      showToast("Account created! Redirecting to Sign In...");
      setTimeout(() => {
        window.location.href = "signin.html";
      }, 900);
    } catch (err) {
      showFormAlert(err.message);
      toggleBtnLoading(btn, false);
    }
  });
}

function handleSignin() {
  const form = document.getElementById("signinForm");
  const btn = document.getElementById("signinSubmitBtn");
  if (!form || !btn) return;

  const validator = bindValidation(form, btn);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFormAlert();
    if (!validator.validateAll()) return;

    const body = {
      email: form.email.value.trim(),
      password: form.password.value,
    };

    try {
      toggleBtnLoading(btn, true, "Signing in...");
      const data = await apiRequest("/api/v1/auth/signin", { method: "POST", body });

      if (data.token) saveToken(data.token);
      if (data.user) saveUser(data.user);

      showToast("Welcome back!");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 700);
    } catch (err) {
      showFormAlert(err.message);
      toggleBtnLoading(btn, false);
    }
  });
}

function handleForgotPassword() {
  const form = document.getElementById("forgotForm");
  const btn = document.getElementById("forgotSubmitBtn");
  if (!form || !btn) return;

  const validator = bindValidation(form, btn);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFormAlert();
    if (!validator.validateAll()) return;

    const email = form.email.value.trim();

    try {
      toggleBtnLoading(btn, true, "Sending code...");
      const data = await apiRequest("/api/v1/auth/forgotPasswords", {
        method: "POST",
        body: { email },
      });

      sessionStorage.setItem("resetEmail", email);
      showToast(data.message || "Reset code sent to your email.");
      setTimeout(() => {
        window.location.href = "verify-code.html";
      }, 900);
    } catch (err) {
      showFormAlert(err.message);
      toggleBtnLoading(btn, false);
    }
  });
}

function handleVerifyCode() {
  const form = document.getElementById("verifyCodeForm");
  const btn = document.getElementById("verifySubmitBtn");
  if (!form || !btn) return;

  const savedEmail = sessionStorage.getItem("resetEmail");
  const subtitle = document.getElementById("verifySubtitle");
  if (savedEmail && subtitle) {
    subtitle.textContent = `Enter the code sent to ${savedEmail}.`;
  }

  const validator = bindValidation(form, btn);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFormAlert();
    if (!validator.validateAll()) return;

    const resetCode = form.resetCode.value.trim();

    try {
      toggleBtnLoading(btn, true, "Verifying...");
      await apiRequest("/api/v1/auth/verifyResetCode", {
        method: "POST",
        body: { resetCode },
      });

      showToast("Code verified!");
      form.classList.add("d-none");

      const resetBox = document.getElementById("resetPasswordSection");
      if (resetBox) {
        resetBox.classList.remove("d-none");
        handleResetPassword(savedEmail);
      }
    } catch (err) {
      showFormAlert(err.message);
      toggleBtnLoading(btn, false);
    }
  });
}

function handleResetPassword(prefillEmail) {
  const form = document.getElementById("resetPasswordForm");
  const btn = document.getElementById("resetPasswordBtn");
  if (!form || !btn) return;

  const emailField = form.querySelector('input[name="email"]');
  if (prefillEmail && emailField) {
    emailField.value = prefillEmail;
    checkField(emailField, form);
  }

  const validator = bindValidation(form, btn);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFormAlert();
    if (!validator.validateAll()) return;

    const body = {
      email: form.email.value.trim(),
      newPassword: form.password.value,
    };

    try {
      toggleBtnLoading(btn, true, "Updating...");
      await apiRequest("/api/v1/auth/resetPassword", { method: "PUT", body });
      sessionStorage.removeItem("resetEmail");
      showToast("Password updated! Sign in with your new password.");
      setTimeout(() => {
        window.location.href = "signin.html";
      }, 900);
    } catch (err) {
      showFormAlert(err.message);
      toggleBtnLoading(btn, false);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  handleSignup();
  handleSignin();
  handleForgotPassword();
  handleVerifyCode();
});
