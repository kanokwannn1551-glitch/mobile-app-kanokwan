/* ==========================================================================
   validate.js — Form Validation แบบไม่ใช้ library
   --------------------------------------------------------------------------
   รูปแบบ HTML ที่ต้องมี:
     <div class="field" data-field="code">
       <label class="field__label" for="code">...</label>
       <input id="code" name="code" class="input">
       <p class="field__error" data-error></p>
     </div>
   ========================================================================== */

(function () {
  "use strict";

  function isEmpty(value) {
    return value === null || value === undefined || String(value).trim() === "";
  }

  function isNumber(value) {
    return !isEmpty(value) && Number.isFinite(Number(value));
  }

  function isInteger(value) {
    return isNumber(value) && Number.isInteger(Number(value));
  }

  function parseNumber(value) {
    var n = Number(String(value).replace(/,/g, "").trim());
    return Number.isFinite(n) ? n : NaN;
  }

  function clearErrors(form) {
    KK.ui.$$(".field", form).forEach(function (field) {
      field.classList.remove("is-invalid");
      var input = field.querySelector("input, select, textarea");
      if (input) input.removeAttribute("aria-invalid");
      var err = field.querySelector("[data-error]");
      if (err) err.textContent = "";
    });
  }

  function showErrors(form, errors) {
    clearErrors(form);
    var names = Object.keys(errors);
    if (!names.length) return true;

    names.forEach(function (name) {
      var field = form.querySelector('[data-field="' + name + '"]');
      if (!field) return;
      field.classList.add("is-invalid");
      var input = field.querySelector("input, select, textarea");
      if (input) input.setAttribute("aria-invalid", "true");
      var err = field.querySelector("[data-error]");
      if (err) err.textContent = errors[name];
    });

    var firstInvalid = form.querySelector(
      ".field.is-invalid input, .field.is-invalid select, .field.is-invalid textarea"
    );
    if (firstInvalid) {
      firstInvalid.focus();
      if (firstInvalid.scrollIntoView) {
        firstInvalid.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }
    return false;
  }

  /* ลบ error ของช่องนั้นทันทีที่ผู้ใช้เริ่มแก้ */
  function bindLiveClear(form) {
    KK.ui.$$("input, select, textarea", form).forEach(function (input) {
      var handler = function () {
        var field = input.closest(".field");
        if (field && field.classList.contains("is-invalid")) {
          field.classList.remove("is-invalid");
          input.removeAttribute("aria-invalid");
          var err = field.querySelector("[data-error]");
          if (err) err.textContent = "";
        }
      };
      input.addEventListener("input", handler);
      input.addEventListener("change", handler);
    });
  }

  /* ---------- กฎที่ใช้บ่อย ---------- */
  var rules = {
    required: function (value, label) {
      return isEmpty(value) ? (label || "ช่องนี้") + "ห้ามว่าง" : null;
    },
    number: function (value, label) {
      if (isEmpty(value)) return null;
      return isNumber(value) ? null : (label || "ช่องนี้") + "ต้องเป็นตัวเลข";
    },
    integer: function (value, label) {
      if (isEmpty(value)) return null;
      return isInteger(value) ? null : (label || "ช่องนี้") + "ต้องเป็นจำนวนเต็ม";
    },
    nonNegative: function (value, label) {
      if (isEmpty(value)) return null;
      return parseNumber(value) >= 0
        ? null
        : (label || "ช่องนี้") + "ต้องไม่ติดลบ";
    },
    positive: function (value, label) {
      if (isEmpty(value)) return null;
      return parseNumber(value) > 0
        ? null
        : (label || "ช่องนี้") + "ต้องมากกว่า 0";
    },
    maxLength: function (value, max, label) {
      if (isEmpty(value)) return null;
      return String(value).trim().length <= max
        ? null
        : (label || "ช่องนี้") + "ต้องไม่เกิน " + max + " ตัวอักษร";
    },
    dateNotBefore: function (value, other, label) {
      if (isEmpty(value) || isEmpty(other)) return null;
      return String(value) >= String(other)
        ? null
        : (label || "วันที่") + "ต้องไม่ก่อนวันที่เริ่มต้น";
    },
  };

  KK.validate = {
    isEmpty: isEmpty,
    isNumber: isNumber,
    isInteger: isInteger,
    parseNumber: parseNumber,
    clearErrors: clearErrors,
    showErrors: showErrors,
    bindLiveClear: bindLiveClear,
    rules: rules,
  };
})();
