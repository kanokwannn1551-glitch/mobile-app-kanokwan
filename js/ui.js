/* ==========================================================================
   ui.js — Utility, Toast, Dialog (Promise-based) และ "Demo submit"
   --------------------------------------------------------------------------
   จุดสำคัญ: ฟังก์ชัน demoSubmit() ถูกออกแบบมาเพื่อ *ไม่หลอกผู้ใช้ว่าบันทึกจริง*
   ทุกครั้งที่กดบันทึก จะแสดงกล่อง "โหมดสาธิต" ก่อนเสมอ
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- DOM helpers ---------- */
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }
  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /* ---------- Escape (กัน XSS เวลาเอาข้อมูลใส่ innerHTML) ---------- */
  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------- Format ---------- */
  var nf = new Intl.NumberFormat("th-TH");

  function fmtNum(n) {
    if (n === null || n === undefined || n === "") return "0";
    return nf.format(Number(n));
  }

  function fmtMoney(n) {
    var value = Number(n);
    if (!Number.isFinite(value)) return "฿0.00";
    return "฿" + value.toFixed(2);
  }

  function toDate(value) {
    if (!value) return null;
    var d = new Date(String(value) + "T00:00:00");
    return isNaN(d.getTime()) ? null : d;
  }

  function fmtDate(value) {
    var d = toDate(value);
    if (!d) return "-";
    return d.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function fmtDateShort(value) {
    var d = toDate(value);
    if (!d) return "-";
    return d.toLocaleDateString("th-TH", { day: "numeric", month: "short" });
  }

  function daysBetween(from, to) {
    var a = toDate(from);
    var b = toDate(to);
    if (!a || !b) return 0;
    return Math.round((b - a) / 86400000);
  }

  /* ---------- Icons (inline SVG) ---------- */
  var ICON_PATHS = {
    home: '<path d="m3 10.5 9-7 9 7"/><path d="M5 9.5V20h14V9.5"/>',
    box: '<path d="M21 8.5v7a2 2 0 0 1-1 1.7l-7 4a2 2 0 0 1-2 0l-7-4a2 2 0 0 1-1-1.7v-7"/><path d="m3.3 8.6 7.7-4.4a2 2 0 0 1 2 0l7.7 4.4"/><path d="m3.5 8 8.5 4.8L20.5 8"/><path d="M12 12.8V21"/>',
    in: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 20h16"/>',
    out: '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M4 4h16"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    forward: '<path d="m9 18 6-6-6-6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 21c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M17 5.2a3.5 3.5 0 0 1 0 6.6"/><path d="M18 15.5c2.3.6 3.9 2.3 3.9 5"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m6 6 1 14h10l1-14"/><path d="M10 11v5M14 11v5"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><path d="M16 14h2"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3.2-6.9"/><path d="M21 3v6h-6"/>',
    download: '<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 21h16"/>',
    print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 17h10v4H7z"/>',
  };

  function icon(name, extraClass) {
    var path = ICON_PATHS[name] || ICON_PATHS.info;
    return (
      '<svg class="' +
      (extraClass || "") +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      path +
      "</svg>"
    );
  }

  /* ---------- Debounce ---------- */
  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var args = arguments;
      var ctx = this;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(ctx, args);
      }, wait || 200);
    };
  }

  /* ---------- Toast ---------- */
  function toast(message, type) {
    var root = $("#toast-root");
    if (!root) return;
    var el = document.createElement("div");
    el.className = "toast toast--" + (type || "info");
    el.setAttribute("role", type === "error" ? "alert" : "status");
    var iconName =
      type === "ok" ? "check" : type === "error" ? "alert" : type === "warn" ? "alert" : "info";
    el.innerHTML = icon(iconName) + "<span>" + escapeHtml(message) + "</span>";
    root.appendChild(el);
    setTimeout(function () {
      el.style.transition = "opacity 200ms ease, transform 200ms ease";
      el.style.opacity = "0";
      el.style.transform = "translateY(6px)";
      setTimeout(function () {
        el.remove();
      }, 220);
    }, 3200);
  }

  /* ---------- Dialog ---------- */
  var openDialogs = [];

  function dialog(options) {
    return new Promise(function (resolve) {
      var overlay = document.createElement("div");
      overlay.className = "overlay";

      var actions = options.actions || [];
      var actionsHtml = actions
        .map(function (a, i) {
          var variant = a.variant || "ghost";
          return (
            '<button type="button" class="btn btn--' +
            variant +
            '" data-value="' +
            escapeHtml(String(a.value)) +
            '"' +
            (i === actions.length - 1 ? " data-autofocus" : "") +
            ">" +
            escapeHtml(a.label) +
            "</button>"
          );
        })
        .join("");

      overlay.innerHTML =
        '<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title">' +
        '<div class="dialog__grip" aria-hidden="true"></div>' +
        '<h2 class="dialog__title" id="dlg-title">' +
        escapeHtml(options.title || "") +
        "</h2>" +
        (options.desc
          ? '<p class="dialog__desc">' + options.desc + "</p>"
          : "") +
        (options.bodyHTML
          ? '<div class="dialog__body">' + options.bodyHTML + "</div>"
          : "") +
        '<div class="dialog__actions' +
        (actions.length === 2 ? " dialog__actions--row" : "") +
        '">' +
        actionsHtml +
        "</div>" +
        "</div>";

      document.body.appendChild(overlay);
      document.body.style.overflow = "hidden";

      openDialogs.push(overlay);

      var previouslyFocused = document.activeElement;

      function close(result) {
        overlay.remove();
        openDialogs = openDialogs.filter(function (o) {
          return o !== overlay;
        });
        if (!openDialogs.length) document.body.style.overflow = "";
        document.removeEventListener("keydown", onKeydown);
        if (previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
        resolve(result);
      }

      function onKeydown(e) {
        if (e.key === "Escape" && options.dismissible !== false) {
          close(null);
          return;
        }
        if (e.key !== "Tab") return;
        // focus trap แบบง่าย
        var focusables = $$("button, [href], input, select, textarea", overlay).filter(
          function (el) {
            return !el.disabled && el.offsetParent !== null;
          }
        );
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }

      overlay.addEventListener("click", function (e) {
        if (e.target === overlay && options.dismissible !== false) close(null);
      });

      $$("button[data-value]", overlay).forEach(function (btn) {
        btn.addEventListener("click", function () {
          close(btn.getAttribute("data-value"));
        });
      });

      document.addEventListener("keydown", onKeydown);

      var autofocus = $("[data-autofocus]", overlay) || $("button", overlay);
      if (autofocus) autofocus.focus();
    });
  }

  function confirm(opts) {
    return dialog({
      title: opts.title,
      desc: opts.desc,
      bodyHTML:
        '<div class="notice notice--' +
        (opts.danger ? "danger" : "info") +
        '">' +
        icon(opts.danger ? "alert" : "info") +
        "<div>" +
        (opts.notice || "กรุณาตรวจสอบข้อมูลก่อนยืนยัน") +
        "</div></div>",
      actions: [
        { label: opts.cancelLabel || "ยกเลิก", value: "cancel" },
        {
          label: opts.confirmLabel || "ยืนยัน",
          value: "confirm",
          variant: opts.danger ? "danger" : "primary",
        },
      ],
    }).then(function (result) {
      return result === "confirm";
    });
  }

  /* ------------------------------------------------------------------------
     demoSubmit — หัวใจของข้อกำหนด "ห้ามแสดงว่าบันทึกสำเร็จจริง"
     ------------------------------------------------------------------------
     1) แสดงสรุปข้อมูลที่จะบันทึก
     2) ระบุชัดเจนว่าเป็น "โหมดสาธิต" และยังไม่มี Backend
     3) คืนค่า true เฉพาะเมื่อผู้ใช้กดยืนยันจำลอง
     ------------------------------------------------------------------------ */
  function demoSubmit(opts) {
    var rows = (opts.rows || [])
      .map(function (row) {
        return (
          '<div class="summary__row"><dt>' +
          escapeHtml(row.label) +
          "</dt><dd>" +
          escapeHtml(String(row.value)) +
          "</dd></div>"
        );
      })
      .join("");

    return dialog({
      title: opts.title || "ตรวจสอบข้อมูล",
      desc:
        opts.desc ||
        "ระบบตรวจสอบข้อมูลถูกต้องแล้ว แต่ยังไม่สามารถบันทึกจริงได้",
      bodyHTML:
        '<dl class="summary">' +
        rows +
        "</dl>" +
        '<div class="notice notice--warn" style="margin-top:var(--sp-3)">' +
        icon("alert") +
        "<div><strong>โหมดสาธิต (Demo mode)</strong><br>โปรเจคนี้ยังไม่มี Backend/ฐานข้อมูล " +
        "ข้อมูลจะถูกจำลองไว้ใน <code>localStorage</code> ของเบราว์เซอร์เครื่องนี้เท่านั้น " +
        "ไม่ใช่การบันทึกข้อมูลจริง</div></div>",
      actions: [
        { label: opts.cancelLabel || "กลับไปแก้ไข", value: "cancel" },
        {
          label: opts.confirmLabel || "จำลองการบันทึก (Demo)",
          value: "confirm",
          variant: "primary",
        },
      ],
    }).then(function (result) {
      return result === "confirm";
    });
  }

  /* ---------- สถานะสินค้า ---------- */
  function statusOf(product) {
    var qty = Number(product.qty);
    var min = Number(product.minQty);
    if (qty <= 0) {
      return { level: "out", label: "สินค้าหมด", cls: "danger", meter: 0 };
    }
    if (qty <= min) {
      return {
        level: "low",
        label: "ใกล้หมด",
        cls: "warn",
        meter: min > 0 ? Math.round((qty / (min * 2)) * 100) : 100,
      };
    }
    return {
      level: "ok",
      label: "ปกติ",
      cls: "ok",
      meter: Math.min(100, Math.round((qty / (min * 2)) * 100)),
    };
  }

  function initials(name) {
    var parts = String(name || "").trim().split(/\s+/);
    if (!parts.length) return "?";
    return parts
      .slice(0, 2)
      .map(function (p) {
        return p.charAt(0);
      })
      .join("");
  }

  function queryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function debounceInput(el, fn, wait) {
    el.addEventListener("input", debounce(fn, wait || 220));
  }

  KK.ui = {
    $: $,
    $$: $$,
    escapeHtml: escapeHtml,
    fmtNum: fmtNum,
    fmtMoney: fmtMoney,
    fmtDate: fmtDate,
    fmtDateShort: fmtDateShort,
    daysBetween: daysBetween,
    icon: icon,
    toast: toast,
    dialog: dialog,
    confirm: confirm,
    demoSubmit: demoSubmit,
    statusOf: statusOf,
    initials: initials,
    queryParam: queryParam,
    debounce: debounce,
    debounceInput: debounceInput,
  };
})();
