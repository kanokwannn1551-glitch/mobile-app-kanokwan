/* ==========================================================================
   pages/login.js — หน้าเข้าสู่ระบบ (mock)
   ========================================================================== */

(function () {
  "use strict";

  var form = KK.ui.$("#loginForm");
  var usernameInput = KK.ui.$("#username");
  var passwordInput = KK.ui.$("#password");
  var errorBox = KK.ui.$("#loginError");
  var errorText = errorBox.querySelector("[data-error-text]");

  /* ถ้าเคยล็อกอินอยู่แล้ว ให้ไปหน้าหลักเลย */
  if (KK.auth.current()) {
    window.location.replace("dashboard.html");
    return;
  }

  /* ---------- ปุ่มกรอกบัญชีทดลอง ---------- */
  var accounts = KK.store.getUsers().filter(function (u) {
    return u.active;
  });
  var list = KK.ui.$("#demoAccounts");

  list.innerHTML = accounts
    .map(function (u) {
      return (
        '<button type="button" class="demo-account" data-username="' +
        KK.ui.escapeHtml(u.username) +
        '">' +
        "<span><strong>" +
        KK.ui.escapeHtml(u.name) +
        "</strong><br><code>" +
        KK.ui.escapeHtml(u.username) +
        " / " +
        KK.ui.escapeHtml(u.password) +
        "</code></span>" +
        '<span class="badge badge--primary">' +
        KK.ui.escapeHtml(KK.auth.roleLabel(u.role)) +
        "</span>" +
        "</button>"
      );
    })
    .join("");

  list.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-username]");
    if (!btn) return;
    usernameInput.value = btn.getAttribute("data-username");
    passwordInput.value = "1234";
    hideError();
    passwordInput.focus();
  });

  /* ---------- แสดง/ซ่อนข้อความ error ---------- */
  function showError(message) {
    errorText.textContent = message;
    errorBox.classList.remove("u-hidden");
  }
  function hideError() {
    errorBox.classList.add("u-hidden");
  }

  KK.validate.bindLiveClear(form);

  /* ---------- submit ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    hideError();

    var data = {
      username: usernameInput.value.trim(),
      password: passwordInput.value,
    };

    /* 1) ตรวจสอบข้อมูลพื้นฐาน (Form Validation) */
    var errors = {};
    var r = KK.validate.rules;
    errors.username = r.required(data.username, "ชื่อผู้ใช้งาน");
    errors.password = r.required(data.password, "รหัสผ่าน");
    Object.keys(errors).forEach(function (k) {
      if (!errors[k]) delete errors[k];
    });

    if (!KK.validate.showErrors(form, errors)) return;

    /* 2) ตรวจสอบกับ mock user */
    var result = KK.auth.login(data.username, data.password);
    if (!result.ok) {
      showError(result.error);
      KK.ui.toast(result.error, "error");
      return;
    }

    var next = KK.ui.queryParam("next");
    var target =
      next && next !== "index.html" ? decodeURIComponent(next) : "dashboard.html";

    KK.ui.toast("เข้าสู่ระบบสำเร็จ (โหมดสาธิต)", "ok");
    setTimeout(function () {
      window.location.href = target;
    }, 350);
  });
})();
