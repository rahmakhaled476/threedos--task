const rules = {
  name: {
    regex: /^[a-zA-Z\s]{3,20}$/,
    msg: "Name must be 3 to 20 letters.",
  },
  email: {
    regex: /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/,
    msg: "Enter a valid email address.",
  },
  password: {
    regex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\W).{8,}$/,
    msg: "Min 8 chars with uppercase, lowercase, number, and special character.",
  },
  signinPassword: {
    regex: /^.{6,}$/,
    msg: "Password must be at least 6 characters.",
  },
  phone: {
    regex: /^01[0125][0-9]{8}$/,
    msg: "Enter a valid Egyptian phone number (e.g. 01012345678).",
  },
  resetCode: {
    regex: /^\d{4,6}$/,
    msg: "Reset code must be 4 to 6 digits.",
  },
};

function checkField(input, form) {
  const key = input.dataset.rule || input.name;
  const feedback = form.querySelector(`[data-feedback="${input.name}"]`);
  let ok = false;
  let errorText = "";

  if (key === "rePassword") {
    const passInput = form.querySelector('input[name="password"]');
    ok = input.value.length > 0 && passInput && input.value === passInput.value;
    errorText = "Passwords do not match.";
  } else if (rules[key]) {
    const val = key === "password" || key === "signinPassword" ? input.value : input.value.trim();
    ok = rules[key].regex.test(val);
    errorText = rules[key].msg;
  } else {
    ok = input.value.trim().length > 0;
    errorText = "This field is required.";
  }

  input.classList.toggle("is-valid", ok);
  input.classList.toggle("is-invalid", !ok);

  if (feedback) {
    feedback.textContent = ok ? "Looks good!" : errorText;
    feedback.classList.toggle("text-success", ok);
    feedback.classList.toggle("text-danger", !ok);
  }

  return ok;
}

function bindValidation(form, submitBtn) {
  if (!form || !submitBtn) return null;

  const fields = Array.from(form.querySelectorAll("input[name]"));
  submitBtn.disabled = true;

  function isFormReady() {
    return fields.every((input) => {
      const key = input.dataset.rule || input.name;
      if (key === "rePassword") {
        const pass = form.querySelector('input[name="password"]');
        return input.value.length > 0 && pass && input.value === pass.value;
      }
      if (rules[key]) {
        const val = key === "password" || key === "signinPassword" ? input.value : input.value.trim();
        return rules[key].regex.test(val);
      }
      return input.value.trim().length > 0;
    });
  }

  fields.forEach((input) => {
    input.addEventListener("input", () => {
      checkField(input, form);

      if (input.name === "password") {
        const rePass = form.querySelector('input[name="rePassword"]');
        if (rePass && rePass.value.length > 0) {
          checkField(rePass, form);
        }
      }

      submitBtn.disabled = !isFormReady();
    });
  });

  return {
    validateAll() {
      fields.forEach((input) => checkField(input, form));
      const valid = isFormReady();
      submitBtn.disabled = !valid;
      return valid;
    },
  };
}

function setupPasswordToggles() {
  document.querySelectorAll(".password-toggle-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.target);
      const icon = btn.querySelector("i");
      if (!input || !icon) return;

      const hidden = input.type === "password";
      input.type = hidden ? "text" : "password";
      icon.classList.toggle("bi-eye", !hidden);
      icon.classList.toggle("bi-eye-slash", hidden);
    });
  });
}

document.addEventListener("DOMContentLoaded", setupPasswordToggles);
