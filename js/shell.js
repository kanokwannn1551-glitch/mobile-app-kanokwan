/* ==========================================================================
   shell.js — App bar + Bottom navigation (สร้างจาก JS ที่เดียว)
   --------------------------------------------------------------------------
   เหตุผลที่สร้างด้วย JS: เมนูต้องกรองตามสิทธิ์ของผู้ใช้ และต้อง hilight
   หน้าที่กำลังเปิดอยู่ จึงรวม logic ไว้ที่เดียวแทนการcopy HTML ทุกหน้า
   ========================================================================== */

(function () {
  "use strict";

  var NAV_ITEMS = [
    { key: "dashboard", label: "หน้าหลัก", href: "dashboard.html", icon: "home" },
    {
      key: "products",
      label: "สินค้า",
      href: "products.html",
      icon: "box",
      perm: "product.view",
    },
    {
      key: "stock-in",
      label: "รับเข้า",
      href: "stock-in.html",
      icon: "in",
      perm: "stock.in",
    },
    {
      key: "stock-out",
      label: "เบิกออก",
      href: "stock-out.html",
      icon: "out",
      perm: "stock.out",
    },
    {
      key: "reports",
      label: "รายงาน",
      href: "reports.html",
      icon: "chart",
      perm: "report.view",
    },
  ];

  function buildAppbar(opts) {
    var session = KK.auth.current() || {};
    var backBtn =
      opts.back === false
        ? ""
        : '<button type="button" class="icon-btn" data-back aria-label="ย้อนกลับ">' +
          KK.ui.icon("back") +
          "</button>";

    return (
      '<div class="appbar__inner">' +
      backBtn +
      '<h1 class="appbar__title">' +
      KK.ui.escapeHtml(opts.title || "") +
      "</h1>" +
      '<div class="appbar__actions">' +
      (opts.actionsHtml || "") +
      '<button type="button" class="icon-btn" data-user-menu aria-label="บัญชีผู้ใช้: ' +
      KK.ui.escapeHtml(session.name || "") +
      '">' +
      KK.ui.icon("user") +
      "</button>" +
      "</div></div>"
    );
  }

  function buildTabbar(active) {
    var items = NAV_ITEMS.filter(function (item) {
      return !item.perm || KK.auth.can(item.perm);
    });

    var html = items
      .map(function (item) {
        var isActive = item.key === active;
        return (
          '<a class="tabbar__item" href="' +
          item.href +
          '"' +
          (isActive ? ' aria-current="page"' : "") +
          ">" +
          KK.ui.icon(item.icon) +
          '<span class="tabbar__label">' +
          item.label +
          "</span></a>"
        );
      })
      .join("");

    return (
      '<div class="tabbar__brand">' +
      '<span class="tabbar__brand-mark">' +
      KK.ui.icon("box") +
      "</span>" +
      '<span class="tabbar__brand-text"><strong>สต็อกสินค้า</strong><small>Inventory System</small></span>' +
      "</div>" +
      html
    );
  }

  function openUserMenu() {
    var session = KK.auth.current() || {};
    KK.ui
      .dialog({
        title: "บัญชีผู้ใช้",
        desc:
          '<strong>' +
          KK.ui.escapeHtml(session.name || "-") +
          "</strong><br>" +
          '<span class="badge badge--primary">' +
          KK.ui.escapeHtml(KK.auth.roleLabel(session.role)) +
          "</span>",
        bodyHTML:
          '<div class="notice notice--info">' +
          KK.ui.icon("info") +
          "<div>ข้อมูลผู้ใช้และสิทธิ์ในหน้านี้เป็นข้อมูลจำลองเพื่อการสาธิต</div></div>",
        actions: [
          {
            label: "รีเซ็ตข้อมูลตัวอย่าง",
            value: "reset",
            variant: "ghost",
          },
          {
            label: "ออกจากระบบ",
            value: "logout",
            variant: "danger",
          },
        ],
      })
      .then(function (result) {
        if (result === "logout") {
          KK.auth.logout();
        } else if (result === "reset") {
          KK.ui
            .confirm({
              title: "รีเซ็ตข้อมูลตัวอย่าง?",
              desc: "ข้อมูลที่แก้ไขในโหมดสาธิตจะถูกแทนที่ด้วยข้อมูลตั้งต้น",
              confirmLabel: "รีเซ็ต",
              danger: true,
              notice:
                "การกระทำนี้ย้อนกลับไม่ได้ และมีผลกับข้อมูลในเบราว์เซอร์นี้เท่านั้น",
            })
            .then(function (ok) {
              if (!ok) return;
              KK.store.resetDemo();
              KK.ui.toast("รีเซ็ตข้อมูลตัวอย่างแล้ว", "ok");
              setTimeout(function () {
                window.location.reload();
              }, 600);
            });
        }
      });
  }

  function mount(opts) {
    opts = opts || {};
    var active = opts.active || document.body.getAttribute("data-page") || "";

    var appbar = document.getElementById("appbar");
    if (appbar) {
      appbar.innerHTML = buildAppbar(opts);
      appbar.setAttribute("role", "banner");
    }

    var tabbar = document.getElementById("tabbar");
    if (tabbar) {
      tabbar.innerHTML = buildTabbar(active);
    }

    // แบนเนอร์โหมดสาธิต (แสดงทุกหน้า)
    if (appbar && !document.querySelector(".demo-banner")) {
      appbar.insertAdjacentHTML(
        "afterend",
        '<div class="demo-banner" role="note">' +
          KK.ui.icon("info") +
          "<div><strong>โหมดสาธิต:</strong> ข้อมูลถูกจำลองในเบราว์เซอร์นี้ (localStorage) และยังไม่เชื่อมต่อ Backend</div></div>"
      );
    }

    // ปุ่มย้อนกลับ
    var back = document.querySelector("[data-back]");
    if (back) {
      back.addEventListener("click", function () {
        if (typeof opts.back === "string") {
          window.location.href = opts.back;
        } else if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.href = "dashboard.html";
        }
      });
    }

    var userBtn = document.querySelector("[data-user-menu]");
    if (userBtn) userBtn.addEventListener("click", openUserMenu);
  }

  KK.shell = { mount: mount, NAV_ITEMS: NAV_ITEMS };
})();
