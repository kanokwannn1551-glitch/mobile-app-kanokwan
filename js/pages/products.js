/* ==========================================================================
   pages/products.js — รายการสินค้า + ค้นหา + ตัวกรอง
   ========================================================================== */

(function () {
  "use strict";

  var ui = KK.ui;

  KK.shell.mount({ title: "รายการสินค้า" });

  if (!KK.auth.can("product.view")) {
    KK.auth.requirePermission("product.view");
    return;
  }

  var state = {
    keyword: "",
    category: "",
    lowOnly: false,
  };

  var listEl = ui.$("#productList");
  var emptyEl = ui.$("#emptyState");
  var countEl = ui.$("#resultCount");
  var searchInput = ui.$("#searchInput");
  var categoryFilter = ui.$("#categoryFilter");
  var lowOnlyBtn = ui.$("#lowOnlyBtn");
  var addBtn = ui.$("#addBtn");

  /* ---------- เติมตัวเลือกประเภทสินค้า ---------- */
  KK.seed.categories.forEach(function (cat) {
    var opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    categoryFilter.appendChild(opt);
  });

  /* ---------- FAB: แสดงเฉพาะผู้มีสิทธิ์เพิ่มสินค้า ---------- */
  if (KK.auth.can("product.create")) addBtn.classList.remove("u-hidden");

  /* ---------- ตัวกรอง ---------- */
  function filtered() {
    var keyword = state.keyword.trim().toLowerCase();
    return KK.store
      .getProducts()
      .filter(function (p) {
        if (state.category && p.category !== state.category) return false;
        if (state.lowOnly && Number(p.qty) > Number(p.minQty)) return false;
        if (!keyword) return true;
        return (
          String(p.name).toLowerCase().indexOf(keyword) !== -1 ||
          String(p.code).toLowerCase().indexOf(keyword) !== -1 ||
          String(p.category).toLowerCase().indexOf(keyword) !== -1
        );
      })
      .sort(function (a, b) {
        return String(a.code).localeCompare(String(b.code));
      });
  }

  function productCard(p) {
    var st = ui.statusOf(p);
    return (
      '<li><a class="item item--' +
      st.level +
      '" href="product-detail.html?id=' +
      encodeURIComponent(p.id) +
      '">' +
      '<span class="item__thumb" aria-hidden="true">' +
      ui.escapeHtml(String(p.code).slice(-2)) +
      "</span>" +
      '<span class="item__body">' +
      '<span class="item__title">' +
      ui.escapeHtml(p.name) +
      "</span>" +
      '<span class="item__meta">' +
      ui.escapeHtml(p.code) +
      " · " +
      ui.escapeHtml(p.category) +
      "</span>" +
      '<span class="item__meta"><span class="badge badge--' +
      st.cls +
      '">' +
      st.label +
      "</span>" +
      '<span>ขั้นต่ำ ' +
      ui.fmtNum(p.minQty) +
      "</span></span>" +
      "</span>" +
      '<span class="item__side">' +
      '<span class="item__qty">' +
      ui.fmtNum(p.qty) +
      "</span>" +
      '<span class="item__unit">' +
      ui.escapeHtml(p.unit) +
      "</span></span>" +
      "</a></li>"
    );
  }

  function render() {
    var items = filtered();

    listEl.innerHTML = items.map(productCard).join("");
    emptyEl.classList.toggle("u-hidden", items.length > 0);
    countEl.textContent =
      "พบ " + ui.fmtNum(items.length) + " รายการ จากทั้งหมด " + ui.fmtNum(KK.store.getProducts().length) + " รายการ";
  }

  /* ---------- Events ---------- */
  ui.debounceInput(searchInput, function () {
    state.keyword = searchInput.value;
    render();
  }, 180);

  searchInput.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      searchInput.value = "";
      state.keyword = "";
      render();
    }
  });

  categoryFilter.addEventListener("change", function () {
    state.category = categoryFilter.value;
    render();
  });

  lowOnlyBtn.addEventListener("click", function () {
    state.lowOnly = !state.lowOnly;
    lowOnlyBtn.setAttribute("aria-pressed", String(state.lowOnly));
    render();
  });

  render();
})();
