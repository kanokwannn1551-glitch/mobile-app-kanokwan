/* ==========================================================================
   pages/dashboard.js — ภาพรวมสต็อก + เมนูตามสิทธิ์
   ========================================================================== */

(function () {
  "use strict";

  var ui = KK.ui;
  var session = KK.auth.current();

  KK.shell.mount({ title: "ภาพรวมสินค้า", back: false });

  /* ---------- ทักทาย + วันที่ ---------- */
  ui.$("#userName").textContent = session ? session.name : "ผู้ใช้";
  ui.$("#todayLabel").textContent = new Date().toLocaleDateString("th-TH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  /* ---------- คำนวณสถิติ ---------- */
  var products = KK.store.getProducts();
  var lowStock = KK.store.lowStockProducts();
  var totalUnits = products.reduce(function (sum, p) {
    return sum + Number(p.qty);
  }, 0);
  var stockValue = products.reduce(function (sum, p) {
    return sum + Number(p.qty) * Number(p.price);
  }, 0);

  var stats = [
    {
      label: ui.icon("box") + "รายการสินค้า",
      value: ui.fmtNum(products.length),
      hint: "สินค้าที่ใช้งานอยู่",
      cls: "",
    },
    {
      label: ui.icon("layers") + "คงเหลือรวม",
      value: ui.fmtNum(totalUnits),
      hint: "นับรวมทุกหน่วย",
      cls: "stat--primary",
    },
    {
      label: ui.icon("alert") + "ใกล้หมด / หมด",
      value: ui.fmtNum(lowStock.length),
      hint: "ต่ำกว่าหรือเท่ากับค่าขั้นต่ำ",
      cls: "stat--warn",
    },
    {
      label: ui.icon("wallet") + "มูลค่าสต็อก",
      value: ui.fmtMoney(stockValue).replace(".00", ""),
      hint: "ราคา × จำนวนคงเหลือ",
      cls: "",
    },
  ];

  ui.$("#stats").innerHTML = stats
    .map(function (s) {
      return (
        '<article class="stat ' +
        s.cls +
        '">' +
        '<div class="stat__label">' +
        s.label +
        "</div>" +
        '<div class="stat__value">' +
        ui.escapeHtml(s.value) +
        "</div>" +
        '<div class="stat__hint">' +
        ui.escapeHtml(s.hint) +
        "</div>" +
        "</article>"
      );
    })
    .join("");

  /* ---------- สินค้าใกล้หมด (3 รายการแรก) ---------- */
  var lowList = ui.$("#lowStockList");
  if (!lowStock.length) {
    ui.$("#lowStockSection").classList.add("u-hidden");
  } else {
    lowList.innerHTML = lowStock
      .sort(function (a, b) {
        return a.qty - b.qty;
      })
      .slice(0, 3)
      .map(function (p) {
        var st = ui.statusOf(p);
        return (
          '<a class="item item--' +
          st.level +
          '" href="product-detail.html?id=' +
          encodeURIComponent(p.id) +
          '">' +
          '<span class="item__thumb" aria-hidden="true">' +
          ui.escapeHtml(p.code.slice(-2)) +
          "</span>" +
          '<span class="item__body">' +
          '<span class="item__title">' +
          ui.escapeHtml(p.name) +
          "</span>" +
          '<span class="item__meta">' +
          ui.escapeHtml(p.code) +
          " · ขั้นต่ำ " +
          ui.fmtNum(p.minQty) +
          " " +
          ui.escapeHtml(p.unit) +
          "</span></span>" +
          '<span class="item__side"><span class="item__qty">' +
          ui.fmtNum(p.qty) +
          '</span><span class="item__unit">' +
          ui.escapeHtml(p.unit) +
          "</span></span>" +
          "</a>"
        );
      })
      .join("");
  }

  /* ---------- เมนูหลัก (กรองตามสิทธิ์) ---------- */
  var MENU = [
    { label: "จัดการสินค้า", href: "products.html", icon: "box", perm: "product.view" },
    { label: "เพิ่มสินค้า", href: "product-form.html", icon: "plus", perm: "product.create" },
    { label: "รับสินค้าเข้า", href: "stock-in.html", icon: "in", perm: "stock.in" },
    { label: "เบิกสินค้าออก", href: "stock-out.html", icon: "out", perm: "stock.out" },
    { label: "แจ้งเตือนใกล้หมด", href: "low-stock.html", icon: "alert", perm: "product.view" },
    { label: "รายงานสินค้า", href: "reports.html", icon: "chart", perm: "report.view" },
    { label: "ยืมสินค้า", href: "borrow.html", icon: "forward", perm: "borrow.create" },
    { label: "ประวัติการยืม", href: "borrows.html", icon: "clock", perm: "borrow.view" },
    { label: "จัดการผู้ใช้", href: "users.html", icon: "users", perm: "user.manage" },
  ];

  ui.$("#menuGrid").innerHTML = MENU.filter(function (item) {
    return !item.perm || KK.auth.can(item.perm);
  })
    .map(function (item) {
      return (
        '<a class="menu-tile" href="' +
        item.href +
        '">' +
        ui.icon(item.icon) +
        "<span>" +
        ui.escapeHtml(item.label) +
        "</span></a>"
      );
    })
    .join("");

  /* ---------- เคลื่อนไหวล่าสุด 4 รายการ ---------- */
  var movements = KK.store.getMovements().slice(0, 4);
  var timeline = ui.$("#recentMovements");

  if (!movements.length) {
    timeline.outerHTML =
      '<div class="empty"><p>ยังไม่มีประวัติการเคลื่อนไหว</p></div>';
  } else {
    timeline.innerHTML = movements
      .map(function (m) {
        var product = KK.store.getProduct(m.productId);
        var isIn = m.type === "in";
        return (
          '<div class="timeline__item timeline__item--' +
          (isIn ? "in" : "out") +
          '">' +
          '<div class="timeline__head">' +
          "<span>" +
          (isIn ? "รับเข้า" : "เบิกออก") +
          " · " +
          ui.escapeHtml(product ? product.name : "สินค้าที่ถูกลบ") +
          "</span>" +
          '<span class="badge badge--' +
          (isIn ? "ok" : "warn") +
          '">' +
          (isIn ? "+" : "−") +
          ui.fmtNum(m.qty) +
          "</span>" +
          "</div>" +
          '<div class="timeline__meta">' +
          ui.fmtDate(m.date) +
          " · " +
          ui.escapeHtml(m.userName) +
          (m.note ? " · " + ui.escapeHtml(m.note) : "") +
          "</div></div>"
        );
      })
      .join("");
  }
})();
