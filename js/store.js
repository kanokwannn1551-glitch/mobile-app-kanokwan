/* ==========================================================================
   store.js — "Mock Database" บน localStorage
   --------------------------------------------------------------------------
   ทำหน้าที่แทน Database ฝั่ง Server ในระหว่างพัฒนา Frontend
   *** ไม่ใช่การบันทึกข้อมูลจริง *** ข้อมูลจะหายเมื่อผู้ใช้ล้างข้อมูลเบราว์เซอร์
   API ทั้งหมดเป็น synchronous เพื่อให้เรียกใช้ง่ายจากหน้าเพจ
   ========================================================================== */

(function () {
  "use strict";

  var DB_KEY = "kk.db.v1";
  var SESSION_KEY = "kk.session"; // ใช้ร่วมกับ guard.js

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadDB() {
    try {
      var raw = localStorage.getItem(DB_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        // ถ้าโครงสร้างข้อมูลเก่า ให้ seed ใหม่
        if (parsed && parsed.version === KK.seed.version) return parsed;
      }
    } catch (err) {
      /* ข้อมูลเสียหาย -> seed ใหม่ */
      console.warn("[store] อ่านข้อมูลไม่สำเร็จ จะสร้างข้อมูลใหม่", err);
    }
    var fresh = clone(KK.seed);
    persist(fresh);
    return fresh;
  }

  function persist(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (err) {
      console.error("[store] เขียน localStorage ไม่สำเร็จ", err);
    }
  }

  var db = loadDB();

  /* ---------- helper ---------- */
  function nextId(prefix, list) {
    var max = 0;
    list.forEach(function (item) {
      var n = parseInt(String(item.id).replace(/\D/g, ""), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return prefix + String(max + 1).padStart(2, "0");
  }

  function today() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  /* ======================================================================
     Products
     ====================================================================== */

  function getProducts(options) {
    var opts = options || {};
    var list = db.products.slice();
    if (!opts.includeInactive) {
      list = list.filter(function (p) {
        return p.active !== false;
      });
    }
    return list;
  }

  function getProduct(id) {
    return (
      db.products.filter(function (p) {
        return p.id === id;
      })[0] || null
    );
  }

  function findByCode(code) {
    var target = String(code || "").trim().toLowerCase();
    return (
      db.products.filter(function (p) {
        return String(p.code).toLowerCase() === target;
      })[0] || null
    );
  }

  function saveProduct(data) {
    if (data.id) {
      var index = -1;
      db.products.forEach(function (p, i) {
        if (p.id === data.id) index = i;
      });
      if (index === -1) return null;
      db.products[index] = Object.assign({}, db.products[index], data, {
        updatedAt: today(),
      });
      persist(db);
      return db.products[index];
    }
    var created = Object.assign(
      {
        id: nextId("p", db.products),
        active: true,
        updatedAt: today(),
      },
      data
    );
    db.products.push(created);
    persist(db);
    return created;
  }

  /* ลบแบบ soft delete: เก็บประวัติการเคลื่อนไหวไว้ (ตาม Acceptance Criteria ข้อ 5) */
  function deleteProduct(id) {
    var p = getProduct(id);
    if (!p) return false;
    p.active = false;
    p.updatedAt = today();
    persist(db);
    return true;
  }

  function lowStockProducts() {
    return getProducts().filter(function (p) {
      return Number(p.qty) <= Number(p.minQty);
    });
  }

  /* ======================================================================
     Stock movement (รับเข้า / เบิกออก)
     ====================================================================== */

  function addMovement(payload) {
    var product = getProduct(payload.productId);
    if (!product) {
      return { ok: false, error: "ไม่พบสินค้าที่เลือก" };
    }

    var qty = Number(payload.qty);
    if (!Number.isFinite(qty) || qty <= 0) {
      return { ok: false, error: "จำนวนต้องมากกว่า 0" };
    }
    if (payload.type === "out" && qty > Number(product.qty)) {
      return {
        ok: false,
        error: "จำนวนที่เบิกเกินจำนวนคงเหลือ (" + product.qty + " " + product.unit + ")",
      };
    }

    product.qty =
      payload.type === "in"
        ? Number(product.qty) + qty
        : Number(product.qty) - qty;
    product.updatedAt = payload.date || today();

    var movement = {
      id: nextId("m", db.movements),
      productId: product.id,
      type: payload.type,
      qty: qty,
      date: payload.date || today(),
      userName: payload.userName || "ไม่ระบุ",
      note: payload.note || "",
    };
    db.movements.unshift(movement);
    persist(db);

    return { ok: true, movement: movement, product: product };
  }

  function getMovements(productId) {
    var list = db.movements.slice();
    if (productId) {
      list = list.filter(function (m) {
        return m.productId === productId;
      });
    }
    return list;
  }

  /* ======================================================================
     Users
     ====================================================================== */

  function getUsers() {
    return db.users.slice();
  }

  function findUserByUsername(username) {
    var target = String(username || "").trim().toLowerCase();
    return (
      db.users.filter(function (u) {
        return String(u.username).toLowerCase() === target;
      })[0] || null
    );
  }

  function saveUser(data) {
    if (data.id) {
      db.users = db.users.map(function (u) {
        return u.id === data.id ? Object.assign({}, u, data) : u;
      });
    } else {
      db.users.push(
        Object.assign({ id: nextId("u", db.users), active: true }, data)
      );
    }
    persist(db);
    return db.users;
  }

  function toggleUserActive(id) {
    db.users = db.users.map(function (u) {
      return u.id === id ? Object.assign({}, u, { active: !u.active }) : u;
    });
    persist(db);
    return db.users;
  }

  /* ======================================================================
     Borrows (ส่วนเพิ่มเติม)
     ====================================================================== */

  function getBorrows() {
    return db.borrows.slice();
  }

  function borrowCode(dateStr) {
    var d = String(dateStr || today()).replace(/-/g, "");
    var count =
      db.borrows.filter(function (b) {
        return b.borrowDate === (dateStr || today());
      }).length + 1;
    return "BR-" + d + "-" + String(count).padStart(2, "0");
  }

  function createBorrow(payload) {
    var product = getProduct(payload.productId);
    if (!product) return { ok: false, error: "ไม่พบสินค้าที่เลือก" };

    var qty = Number(payload.qty);
    if (!Number.isFinite(qty) || qty <= 0) {
      return { ok: false, error: "จำนวนต้องมากกว่า 0" };
    }
    if (qty > Number(product.qty)) {
      return { ok: false, error: "จำนวนที่ยืมเกินจำนวนคงเหลือ" };
    }

    var borrow = {
      id: nextId("b", db.borrows),
      code: borrowCode(payload.borrowDate),
      productId: product.id,
      borrower: payload.borrower,
      qty: qty,
      borrowDate: payload.borrowDate || today(),
      dueDate: payload.dueDate,
      returnDate: null,
      status: "borrowed",
    };

    // ตัดสต็อกทันทีที่ยืม (ตามแนวทางใน Design.md)
    product.qty = Number(product.qty) - qty;
    db.borrows.unshift(borrow);
    db.movements.unshift({
      id: nextId("m", db.movements),
      productId: product.id,
      type: "out",
      qty: qty,
      date: borrow.borrowDate,
      userName: payload.userName || "ไม่ระบุ",
      note: "ยืมโดย " + payload.borrower,
    });
    persist(db);
    return { ok: true, borrow: borrow, product: product };
  }

  function returnBorrow(id, returnDate) {
    var borrow = db.borrows.filter(function (b) {
      return b.id === id;
    })[0];
    if (!borrow || borrow.status === "returned") {
      return { ok: false, error: "ไม่พบรายการยืมที่ต้องการคืน" };
    }

    var product = getProduct(borrow.productId);
    if (product) {
      product.qty = Number(product.qty) + Number(borrow.qty);
      product.updatedAt = returnDate || today();
      db.movements.unshift({
        id: nextId("m", db.movements),
        productId: product.id,
        type: "in",
        qty: borrow.qty,
        date: returnDate || today(),
        userName: "ระบบ (คืนอุปกรณ์)",
        note: "คืนจาก " + borrow.borrower,
      });
    }

    borrow.status = "returned";
    borrow.returnDate = returnDate || today();
    persist(db);
    return { ok: true, borrow: borrow, product: product };
  }

  /* ======================================================================
     Utilities
     ====================================================================== */

  function resetDemo() {
    db = clone(KK.seed);
    persist(db);
    return db;
  }

  KK.store = {
    // products
    getProducts: getProducts,
    getProduct: getProduct,
    findByCode: findByCode,
    saveProduct: saveProduct,
    deleteProduct: deleteProduct,
    lowStockProducts: lowStockProducts,
    // movements
    addMovement: addMovement,
    getMovements: getMovements,
    // users
    getUsers: getUsers,
    findUserByUsername: findUserByUsername,
    saveUser: saveUser,
    toggleUserActive: toggleUserActive,
    // borrows
    getBorrows: getBorrows,
    createBorrow: createBorrow,
    returnBorrow: returnBorrow,
    // misc
    resetDemo: resetDemo,
    today: today,
    SESSION_KEY: SESSION_KEY,
  };
})();
