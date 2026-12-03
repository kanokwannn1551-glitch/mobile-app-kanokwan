/* ==========================================================================
   pages/product-detail.js — รายละเอียดสินค้า / แก้ไข / ลบ (soft delete)
   ========================================================================== */

(function () {
  "use strict";

  var ui = KK.ui;
  var root = ui.$("#detailRoot");
  var id = ui.queryParam("id");
  var product = KK.store.getProduct(id);

  KK.shell.mount({ title: "รายละเอียดสินค้า" });

  if (!KK.auth.can("product.view")) {
    KK.auth.requirePermission("product.view");
    return;
  }

  /* ---------- ไม่พบสินค้า ---------- */
  if (!product) {
    root.innerHTML =
      '<div class="empty"><p class="empty__title">ไม่พบสินค้า</p>' +
      "<p>รายการนี้อาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง</p>" +
      '<a class="btn btn--secondary" href="products.html">กลับไปรายการสินค้า</a></div>';
    return;
  }

  /* ---------- แจ้งผลหลังกลับจากหน้าแก้ไข ---------- */
  if (ui.queryParam("saved") === "1") {
    setTimeout(function () {
      ui.toast("อัปเดตข้อมูลในโหมดสาธิตแล้ว (localStorage)", "ok");
    }, 200);
  }

  var st = ui.statusOf(product);

  /* ---------- ประวัติการเคลื่อนไหว ---------- */
  var movements = KK.store.getMovements(product.id).slice(0, 6);
  var movementsHtml = movements.length
    ? '<div class="timeline">' +
      movements
        .map(function (m) {
          var isIn = m.type === "in";
          return (
            '<div class="timeline__item timeline__item--' +
            (isIn ? "in" : "out") +
            '">' +
            '<div class="timeline__head">' +
            "<span>" +
            (isIn ? "รับเข้า" : "เบิกออก") +
            "</span>" +
            '<span class="badge badge--' +
            (isIn ? "ok" : "warn") +
            '">' +
            (isIn ? "+" : "−") +
            ui.fmtNum(m.qty) +
            "</span></div>" +
            '<div class="timeline__meta">' +
            ui.fmtDate(m.date) +
            " · " +
            ui.escapeHtml(m.userName) +
            (m.note ? " · " + ui.escapeHtml(m.note) : "") +
            "</div></div>"
          );
        })
        .join("") +
      "</div>"
    : '<div class="empty"><p>ยังไม่มีประวัติการเคลื่อนไหวของสินค้านี้</p></div>';

  /* ---------- ปุ่มจัดการตามสิทธิ์ ---------- */
  var actions = [];
  if (KK.auth.can("product.edit")) {
    actions.push(
      '<a class="btn btn--secondary" href="product-form.html?id=' +
        encodeURIComponent(product.id) +
        '">' +
        ui.icon("edit") +
        "แก้ไขข้อมูล</a>"
    );
  }
  if (KK.auth.can("product.delete")) {
    actions.push(
      '<button class="btn btn--danger-soft" type="button" id="deleteBtn">' +
        ui.icon("trash") +
        "ลบสินค้า</button>"
    );
  }

  var stockActions = [];
  if (KK.auth.can("stock.in")) {
    stockActions.push(
      '<a class="btn btn--primary" href="stock-in.html?product=' +
        encodeURIComponent(product.id) +
        '">' +
        ui.icon("in") +
        "รับเข้า</a>"
    );
  }
  if (KK.auth.can("stock.out")) {
    stockActions.push(
      '<a class="btn btn--ghost" href="stock-out.html?product=' +
        encodeURIComponent(product.id) +
        '">' +
        ui.icon("out") +
        "เบิกออก</a>"
    );
  }

  root.innerHTML =
    '<section class="card">' +
    '<div class="hero">' +
    '<div class="hero__thumb" aria-hidden="true">' +
    ui.escapeHtml(String(product.code).slice(-2)) +
    "</div>" +
    '<h2 class="hero__title">' +
    ui.escapeHtml(product.name) +
    "</h2>" +
    '<p class="hero__meta">' +
    ui.escapeHtml(product.code) +
    " · " +
    ui.escapeHtml(product.category) +
    "</p>" +
    '<span class="badge badge--' +
    st.cls +
    '">' +
    st.label +
    "</span>" +
    "</div>" +
    '<div class="meter" role="img" aria-label="คงเหลือ ' +
    product.qty +
    " จากค่าขั้นต่ำ " +
    product.minQty +
    '"><div class="meter__fill meter__fill--' +
    (st.level === "ok" ? "" : st.level === "low" ? "warn" : "danger") +
    '" style="width:' +
    Math.max(st.meter, 3) +
    '%"></div></div>' +
    '<p class="u-xs u-muted u-center" style="margin-top:8px">คงเหลือ ' +
    '<strong class="u-num">' +
    ui.fmtNum(product.qty) +
    "</strong> " +
    ui.escapeHtml(product.unit) +
    " · ค่าขั้นต่ำ " +
    ui.fmtNum(product.minQty) +
    " " +
    ui.escapeHtml(product.unit) +
    "</p></section>" +

    '<section class="card" style="margin-top:var(--sp-3)">' +
    '<dl class="dl">' +
    row("รหัสสินค้า", ui.escapeHtml(product.code)) +
    row("ชื่อสินค้า", ui.escapeHtml(product.name)) +
    row("ประเภท", ui.escapeHtml(product.category)) +
    row("ราคาต่อหน่วย", ui.fmtMoney(product.price)) +
    row("จำนวนคงเหลือ", ui.fmtNum(product.qty) + " " + ui.escapeHtml(product.unit)) +
    row("ค่าขั้นต่ำ (แจ้งเตือน)", ui.fmtNum(product.minQty) + " " + ui.escapeHtml(product.unit)) +
    row("มูลค่าคงเหลือ", ui.fmtMoney(Number(product.qty) * Number(product.price))) +
    row("อัปเดตล่าสุด", ui.fmtDate(product.updatedAt)) +
    "</dl></section>" +

    (stockActions.length
      ? '<div class="btn-row" style="margin-top:var(--sp-4)">' + stockActions.join("") + "</div>"
      : "") +
    (actions.length
      ? '<div class="btn-row" style="margin-top:var(--sp-2)">' + actions.join("") + "</div>"
      : "") +

    '<section class="section"><div class="card">' +
    '<div class="card__head"><h3 class="card__title">ประวัติการเคลื่อนไหว</h3></div>' +
    movementsHtml +
    "</div></section>";

  function row(key, val) {
    return (
      '<div class="dl__row"><span class="dl__key">' +
      key +
      '</span><span class="dl__val">' +
      val +
      "</span></div>"
    );
  }

  /* ---------- ลบสินค้า ---------- */
  var deleteBtn = ui.$("#deleteBtn");
  if (deleteBtn) {
    deleteBtn.addEventListener("click", function () {
      ui.confirm({
        title: "ยืนยันการลบสินค้า",
        desc:
          "คุณกำลังจะลบ <strong>" +
          ui.escapeHtml(product.name) +
          "</strong> (รหัส " +
          ui.escapeHtml(product.code) +
          ")",
        confirmLabel: "ลบสินค้า",
        danger: true,
        notice:
          "โหมดสาธิต: สินค้าจะถูกเปลี่ยนสถานะเป็น &quot;ไม่ใช้งาน&quot; ใน localStorage ของเบราว์เซอร์นี้ " +
          "ประวัติการเคลื่อนไหวจะยังคงอยู่ และไม่ได้ลบข้อมูลจากฐานข้อมูลจริง",
      }).then(function (ok) {
        if (!ok) return;
        KK.store.deleteProduct(product.id);
        ui.toast("ลบในโหมดสาธิตแล้ว (localStorage)", "ok");
        setTimeout(function () {
          window.location.href = "products.html";
        }, 700);
      });
    });
  }
})();
