/* ==========================================================================
   pages/product-form.js — เพิ่ม / แก้ไขสินค้า (พร้อม Form Validation)
   --------------------------------------------------------------------------
   ขั้นตอนการบันทึก:
     1. ตรวจสอบความถูกต้องของข้อมูล (ฝั่ง client)
     2. แสดงสรุป + กล่อง "โหมดสาธิต" ให้ผู้ใช้ยืนยัน
     3. จึงบันทึกลง localStorage (ไม่ใช่ฐานข้อมูลจริง)
   ========================================================================== */

(function () {
  "use strict";

  var ui = KK.ui;
  var r = KK.validate.rules;

  var editId = ui.queryParam("id");
  var editing = editId ? KK.store.getProduct(editId) : null;
  var isEdit = Boolean(editing);

  /* ---------- ตรวจสิทธิ์ตามโหมด ---------- */
  var permission = isEdit ? "product.edit" : "product.create";
  if (!KK.auth.requirePermission(permission)) return;

  KK.shell.mount({
    title: isEdit ? "แก้ไขสินค้า" : "เพิ่มสินค้า",
    back: isEdit
      ? "product-detail.html?id=" + encodeURIComponent(editId)
      : "products.html",
  });

  var form = ui.$("#productForm");
  var submitBtn = ui.$("#submitBtn");
  var titleEl = ui.$("#formTitle");
  var cancelBtn = ui.$("#cancelBtn");

  /* ---------- เตรียมตัวเลือกประเภท ---------- */
  var categorySelect = ui.$("#category");
  KK.seed.categories.forEach(function (cat) {
    var opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    categorySelect.appendChild(opt);
  });

  /* ---------- เติมข้อมูลเมื่ออยู่ในโหมดแก้ไข ---------- */
  if (isEdit) {
    titleEl.textContent = "แก้ไขข้อมูลสินค้า";
    submitBtn.textContent = "บันทึกการแก้ไข";
    ui.$("#code").value = editing.code;
    ui.$("#name").value = editing.name;
    ui.$("#category").value = editing.category;
    ui.$("#unit").value = editing.unit;
    ui.$("#price").value = editing.price;
    ui.$("#qty").value = editing.qty;
    ui.$("#minQty").value = editing.minQty;
    cancelBtn.href = "product-detail.html?id=" + encodeURIComponent(editing.id);
  }

  KK.validate.bindLiveClear(form);

  /* ---------- อ่านค่าจากฟอร์ม ---------- */
  function readValues() {
    return {
      code: ui.$("#code").value.trim(),
      name: ui.$("#name").value.trim(),
      category: categorySelect.value,
      unit: ui.$("#unit").value.trim(),
      price: ui.$("#price").value.trim(),
      qty: ui.$("#qty").value.trim(),
      minQty: ui.$("#minQty").value.trim(),
    };
  }

  /* ---------- ตรวจสอบข้อมูล ---------- */
  function validate(values) {
    var errors = {};

    var codeError = r.required(values.code, "รหัสสินค้า") || r.maxLength(values.code, 20, "รหัสสินค้า");
    if (!codeError) {
      var duplicate = KK.store.findByCode(values.code);
      if (duplicate && (!isEdit || duplicate.id !== editing.id)) {
        codeError = "รหัสสินค้านี้ถูกใช้แล้ว (" + duplicate.name + ")";
      }
    }
    if (codeError) errors.code = codeError;

    var nameError = r.required(values.name, "ชื่อสินค้า") || r.maxLength(values.name, 80, "ชื่อสินค้า");
    if (nameError) errors.name = nameError;

    var catError = r.required(values.category, "ประเภทสินค้า");
    if (catError) errors.category = catError;

    var unitError = r.required(values.unit, "หน่วยนับ");
    if (unitError) errors.unit = unitError;

    var priceError =
      r.required(values.price, "ราคา") ||
      r.number(values.price, "ราคา") ||
      r.nonNegative(values.price, "ราคา") ||
      (KK.validate.parseNumber(values.price) > 1000000 ? "ราคาสูงเกินไป (เกิน 1,000,000 บาท)" : null);
    if (priceError) errors.price = priceError;

    var qtyError =
      r.required(values.qty, "จำนวนคงเหลือ") ||
      r.integer(values.qty, "จำนวนคงเหลือ") ||
      r.nonNegative(values.qty, "จำนวนคงเหลือ");
    if (qtyError) errors.qty = qtyError;

    var minError =
      r.required(values.minQty, "ค่าขั้นต่ำ") ||
      r.integer(values.minQty, "ค่าขั้นต่ำ") ||
      r.nonNegative(values.minQty, "ค่าขั้นต่ำ");
    if (minError) errors.minQty = minError;

    return errors;
  }

  /* ---------- Submit ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var values = readValues();
    var errors = validate(values);

    if (!KK.validate.showErrors(form, errors)) {
      ui.toast("กรุณาแก้ไขข้อมูลในช่องที่ทำเครื่องหมายไว้", "error");
      return;
    }

    var preview = {
      id: isEdit ? editing.id : null,
      code: values.code,
      name: values.name,
      category: values.category,
      unit: values.unit,
      price: KK.validate.parseNumber(values.price),
      qty: Number(values.qty),
      minQty: Number(values.minQty),
    };

    ui.demoSubmit({
      title: isEdit ? "ตรวจสอบการแก้ไขข้อมูล" : "ตรวจสอบข้อมูลสินค้าใหม่",
      desc: "ข้อมูลผ่านการตรวจสอบแล้ว เลือกดำเนินการต่อเพื่อจำลองการบันทึก",
      rows: [
        { label: "รหัสสินค้า", value: preview.code },
        { label: "ชื่อสินค้า", value: preview.name },
        { label: "ประเภท", value: preview.category },
        { label: "หน่วยนับ", value: preview.unit },
        { label: "ราคาต่อหน่วย", value: ui.fmtMoney(preview.price) },
        { label: "จำนวนคงเหลือ", value: ui.fmtNum(preview.qty) + " " + preview.unit },
        { label: "ค่าขั้นต่ำ", value: ui.fmtNum(preview.minQty) + " " + preview.unit },
      ],
      confirmLabel: isEdit ? "จำลองการบันทึกการแก้ไข" : "จำลองการเพิ่มสินค้า",
    }).then(function (confirmed) {
      if (!confirmed) return;

      var saved = KK.store.saveProduct(preview);
      if (!saved) {
        ui.toast("ไม่สามารถบันทึกในโหมดสาธิตได้", "error");
        return;
      }

      ui.toast("บันทึกในโหมดสาธิตแล้ว (เก็บใน localStorage)", "ok");
      setTimeout(function () {
        window.location.href =
          "product-detail.html?id=" + encodeURIComponent(saved.id) + "&saved=1";
      }, 700);
    });
  });
})();
