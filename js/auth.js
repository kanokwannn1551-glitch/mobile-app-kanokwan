/* ==========================================================================
   auth.js — Mock Authentication & Role-based UI
   --------------------------------------------------------------------------
   *** ไม่ใช่ระบบยืนยันตัวตนจริง *** รหัสผ่านถูกเก็บเป็น plain text ใน mock data
   ใช้เพื่อสาธิตการซ่อน/แสดงเมนูตามสิทธิ์เท่านั้น
   ========================================================================== */

(function () {
  "use strict";

  var ROLES = {
    admin: {
      label: "ผู้ดูแลระบบ",
      short: "Admin",
      permissions: [
        "product.view",
        "product.create",
        "product.edit",
        "product.delete",
        "stock.in",
        "stock.out",
        "report.view",
        "user.manage",
        "borrow.create",
        "borrow.view",
      ],
    },
    staff: {
      label: "พนักงานคลังสินค้า",
      short: "Staff",
      permissions: [
        "product.view",
        "stock.in",
        "stock.out",
        "borrow.create",
        "borrow.view",
      ],
    },
    owner: {
      label: "เจ้าของร้าน / ผู้จัดการ",
      short: "Owner",
      permissions: ["product.view", "report.view", "borrow.view"],
    },
  };

  function readSession() {
    try {
      var raw = localStorage.getItem(KK.store.SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function current() {
    return readSession();
  }

  function login(username, password) {
    if (!username || !password) {
      return { ok: false, error: "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน" };
    }
    var user = KK.store.findUserByUsername(username);
    if (!user) {
      return { ok: false, error: "ไม่พบชื่อผู้ใช้นี้ในระบบ" };
    }
    if (!user.active) {
      return { ok: false, error: "บัญชีนี้ถูกปิดการใช้งาน กรุณาติดต่อผู้ดูแลระบบ" };
    }
    if (user.password !== password) {
      return { ok: false, error: "รหัสผ่านไม่ถูกต้อง" };
    }

    var session = {
      userId: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      loginAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(KK.store.SESSION_KEY, JSON.stringify(session));
    } catch (e) {
      console.error(e);
    }
    return { ok: true, session: session };
  }

  function logout() {
    localStorage.removeItem(KK.store.SESSION_KEY);
    window.location.href = "index.html";
  }

  function can(permission) {
    var session = current();
    if (!session) return false;
    var role = ROLES[session.role];
    if (!role) return false;
    return role.permissions.indexOf(permission) !== -1;
  }

  function roleLabel(role) {
    return (ROLES[role] && ROLES[role].label) || role || "-";
  }

  function roleShort(role) {
    return (ROLES[role] && ROLES[role].short) || role || "-";
  }

  /* กันการเข้าถึงหน้าโดยตรงจาก URL: redirect กลับหน้า login */
  function requirePermission(permission) {
    if (!current()) {
      window.location.replace("index.html");
      return false;
    }
    if (permission && !can(permission)) {
      KK.ui.toast("คุณไม่มีสิทธิ์เข้าถึงหน้านี้", "error");
      setTimeout(function () {
        window.location.replace("dashboard.html");
      }, 700);
      return false;
    }
    return true;
  }

  KK.auth = {
    ROLES: ROLES,
    current: current,
    login: login,
    logout: logout,
    can: can,
    roleLabel: roleLabel,
    roleShort: roleShort,
    requirePermission: requirePermission,
  };
})();
