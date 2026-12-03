/* ==========================================================================
   guard.js — ตัวกันหน้า (โหลดใน <head> ก่อนวาดหน้า เพื่อไม่ให้เนื้อหา flash)
   --------------------------------------------------------------------------
   ถ้าไม่มี session จะ redirect ไปหน้า login ทันที
   ========================================================================== */

(function () {
  "use strict";
  try {
    var raw = localStorage.getItem("kk.session");
    if (!raw) {
      var next = encodeURIComponent(location.pathname.split("/").pop() + location.search);
      location.replace("index.html?next=" + next);
    }
  } catch (e) {
    /* localStorage ถูกปิด -> ปล่อยผ่าน แล้วให้หน้า login จัดการ */
  }
})();
