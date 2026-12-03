/**
 * ====================================================================
 * ระบบจัดการสต็อกสินค้า (Inventory Management System)
 * File: js/app.js
 * Theme: Sky Blue Pastel Design (ตรงตามภาพต้นแบบทั้ง 3 รูป)
 * ====================================================================
 */

// Application State
const AppState = {
    currentView: 'dashboard',
    previousView: 'dashboard',
    products: [],
    transactions: [],
    currentUser: null,
    selectedProduct: null,
    searchQuery: '',
    selectedCategory: 'ALL',
    selectedStockFilter: 'ALL',
    stockOutQty: 1
};

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    AppState.products = window.MockStore.getProducts();
    AppState.transactions = window.MockStore.getTransactions();
    AppState.currentUser = window.MockStore.getCurrentUser();

    setupNavigation();
    setupEventListeners();

    const urlParams = new URLSearchParams(window.location.search);
    const hasPhpSearchQuery = urlParams.has('q');
    const initialHash = window.location.hash.replace('#', '') || (hasPhpSearchQuery ? 'products' : 'dashboard');
    navigateTo(initialHash);

    updateUserUI();
    updateAlertBadge();
}

/**
 * Navigation & Routing
 */
function setupNavigation() {
    window.addEventListener('hashchange', () => {
        const route = window.location.hash.replace('#', '') || 'dashboard';
        if (route !== AppState.currentView) {
            navigateTo(route);
        }
    });

    const menuBtn = document.getElementById('btn-open-menu');
    const drawerBackdrop = document.getElementById('drawer-backdrop');
    const drawerCloseBtn = document.getElementById('btn-close-drawer');

    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            drawerBackdrop.classList.add('open');
        });
    }

    if (drawerCloseBtn) {
        drawerCloseBtn.addEventListener('click', () => {
            drawerBackdrop.classList.remove('open');
        });
    }

    if (drawerBackdrop) {
        drawerBackdrop.addEventListener('click', (e) => {
            if (e.target === drawerBackdrop) {
                drawerBackdrop.classList.remove('open');
            }
        });
    }
}

function navigateTo(viewName, params = {}) {
    if (window.location.hash !== `#${viewName}`) {
        if (window.history && window.history.pushState) {
            window.history.pushState(null, null, `#${viewName}`);
        } else {
            window.location.hash = `#${viewName}`;
        }
    }

    if (AppState.currentView !== viewName) {
        AppState.previousView = AppState.currentView;
    }
    AppState.currentView = viewName;

    if (viewName === 'login') {
        renderLoginView();
        switchActiveView('view-login');
        toggleAppChrome(false);
        return;
    }

    toggleAppChrome(true);

    if (viewName === 'users' && AppState.currentUser.role !== 'admin') {
        showToast('⚠️ เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถเข้าถึงหน้าจัดการผู้ใช้งานได้', 'warning');
        navigateTo('dashboard');
        return;
    }

    const drawerBackdrop = document.getElementById('drawer-backdrop');
    if (drawerBackdrop) drawerBackdrop.classList.remove('open');

    switchActiveView(`view-${viewName}`);
    updateActiveNavLinks(viewName);
    updateHeaderTitle(viewName);

    switch (viewName) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'products':
            renderProductList();
            break;
        case 'add-product':
            renderAddProduct();
            break;
        case 'product-detail':
            renderProductDetail(params.productId || AppState.selectedProduct?.id);
            break;
        case 'stock-in':
            renderStockIn(params.productId);
            break;
        case 'stock-out':
            renderStockOut(params.productId);
            break;
        case 'alerts':
            renderLowStockAlerts();
            break;
        case 'reports':
            renderReports();
            break;
        case 'users':
            renderUserManagement();
            break;
        default:
            renderDashboard();
            break;
    }

    const mainEl = document.querySelector('.app-main');
    if (mainEl) mainEl.scrollTop = 0;
}

function switchActiveView(viewId) {
    document.querySelectorAll('.app-view').forEach(view => {
        view.classList.remove('active');
    });
    const target = document.getElementById(viewId);
    if (target) {
        target.classList.add('active');
    }
}

function toggleAppChrome(visible) {
    const header = document.querySelector('.app-header');
    const bottomDock = document.querySelector('.bottom-dock');
    const banner = document.querySelector('.prototype-notice-banner');

    if (header) header.style.display = visible ? 'flex' : 'none';
    if (bottomDock) bottomDock.style.display = visible ? 'flex' : 'none';
    if (banner) banner.style.display = visible ? 'flex' : 'none';
}

function updateHeaderTitle(viewName) {
    const titleEl = document.getElementById('header-title');
    const backBtn = document.getElementById('btn-header-back');
    const menuBtn = document.getElementById('btn-open-menu');

    const titles = {
        'dashboard': 'ระบบจัดการสต็อก',
        'products': 'รายการสินค้า',
        'add-product': 'เพิ่มสินค้า',
        'product-detail': 'รายละเอียดสินค้า',
        'stock-in': 'รับสินค้าเข้า',
        'stock-out': '🛒 เบิกสินค้าออก',
        'alerts': '🔔 แจ้งเตือนสินค้าใกล้หมด',
        'reports': 'รายงานสินค้า',
        'users': '👥 จัดการผู้ใช้งาน (admin)'
    };

    if (titleEl) {
        titleEl.textContent = titles[viewName] || 'ระบบจัดการสต็อก';
    }

    const subScreens = ['add-product', 'product-detail', 'stock-in', 'stock-out', 'alerts', 'reports', 'users'];
    if (subScreens.includes(viewName)) {
        if (backBtn) backBtn.style.display = 'inline-flex';
        if (menuBtn) menuBtn.style.display = 'none';
    } else {
        if (backBtn) backBtn.style.display = 'none';
        if (menuBtn) menuBtn.style.display = 'inline-flex';
    }
}

function updateActiveNavLinks(viewName) {
    document.querySelectorAll('.dock-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-target') === viewName) {
            item.classList.add('active');
        }
    });

    document.querySelectorAll('.drawer-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${viewName}`) {
            link.classList.add('active');
        }
    });
}

/**
 * ====================================================================
 * VIEW RENDERERS (10 หน้าจอตามแบบในรูปภาพเป๊ะๆ)
 * ====================================================================
 */

/**
 * หน้าจอที่ 1: เข้าสู่ระบบ (Login) - รูป 3 หน้า 1
 */
function renderLoginView() {
    const container = document.getElementById('view-login');
    if (!container) return;

    container.innerHTML = `
        <div style="min-height: 80vh; display: flex; flex-direction: column; justify-content: center; padding: 10px 6px;">
            
            <!-- โลโก้และภาพกราฟิกสต็อกสินค้าตามภาพต้นแบบ -->
            <div style="text-align: center; margin-bottom: 24px;">
                <div style="position: relative; display: inline-block; width: 140px; height: 120px;">
                    <!-- Badge Icon Box -->
                    <div style="font-size: 4rem; filter: drop-shadow(0 6px 12px rgba(0, 102, 204, 0.25));">📦</div>
                    <div style="position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); background: #0066cc; color: white; padding: 4px 14px; border-radius: 9999px; font-weight: 800; font-size: 0.85rem; white-space: nowrap; box-shadow: 0 4px 10px rgba(0, 76, 153, 0.3);">
                        ระบบจัดการสต็อกสินค้า
                    </div>
                </div>
            </div>

            <!-- กล่องทดสอบสลับบทบาทรวดเร็ว -->
            <div style="background-color: #ffffff; border: 1.5px dashed var(--primary-blue); border-radius: 18px; padding: 12px; margin-bottom: 16px; font-size: 0.78rem;">
                <div style="font-weight: 800; color: var(--text-navy); margin-bottom: 6px;">⚡ สลับบทบาททดสอบด่วน:</div>
                <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                    <button class="btn-pill btn-pill-sm btn-pill-light-blue" onclick="quickLogin('admin')">🔑 Admin</button>
                    <button class="btn-pill btn-pill-sm btn-pill-light-blue" onclick="quickLogin('staff')">👷 พนักงานคลัง</button>
                    <button class="btn-pill btn-pill-sm btn-pill-light-blue" onclick="quickLogin('manager')">👔 ผู้จัดการ</button>
                </div>
            </div>

            <!-- ฟอร์มเข้าสู่ระบบตามรูป -->
            <div class="form-card">
                <form id="form-login" onsubmit="handleLoginSubmit(event)">
                    <div class="form-group-pill">
                        <label class="form-label-pill" for="login-username">
                            <span>👤</span> <span>ชื่อผู้ใช้งาน</span>
                        </label>
                        <input type="text" id="login-username" class="input-pill" placeholder="กรอกชื่อผู้ใช้งาน" value="admin">
                    </div>

                    <div class="form-group-pill" style="margin-bottom: 20px;">
                        <label class="form-label-pill" for="login-password">
                            <span>🔒</span> <span>รหัสผ่าน</span>
                        </label>
                        <input type="password" id="login-password" class="input-pill" placeholder="กรอกรหัสผ่าน" value="password123">
                    </div>

                    <button type="submit" class="btn-pill btn-pill-blue" style="width: 100%; padding: 12px; font-size: 0.95rem;">
                        <span>↪</span> <span>เข้าสู่ระบบ</span>
                    </button>
                </form>
            </div>

            <div style="text-align: center; font-size: 0.74rem; color: var(--text-navy-light); font-weight: 500;">
                ${MOCK_CONFIG.noticeText}
            </div>
        </div>
    `;
}

function quickLogin(roleName) {
    const users = window.MockStore.getUsers();
    const user = users.find(u => u.role === roleName);
    if (user) {
        document.getElementById('login-username').value = user.username;
        document.getElementById('login-password').value = user.password;
        handleLoginSubmit(new Event('submit'));
    }
}

function handleLoginSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    const usernameInput = document.getElementById('login-username');
    const passwordInput = document.getElementById('login-password');

    const result = window.Validator.validateLoginForm({
        username: usernameInput.value,
        password: passwordInput.value
    });

    if (!result.isValid) {
        showToast('⚠️ กรุณากรอกชื่อผู้ใช้และรหัสผ่าน', 'danger');
        return;
    }

    const users = window.MockStore.getUsers();
    const matched = users.find(u => u.username.toLowerCase() === usernameInput.value.trim().toLowerCase());

    if (matched) {
        AppState.currentUser = matched;
        window.MockStore.setCurrentUser(matched);
        updateUserUI();
        showToast(`✅ ยินดีต้อนรับ ${matched.fullName} (${matched.roleLabel})`, 'success');
        navigateTo('dashboard');
    } else {
        showToast('❌ ไม่พบชื่อผู้ใช้งานนี้ในระบบจำลอง', 'danger');
    }
}

/**
 * หน้าจอที่ 2: หน้าหลัก (Dashboard) - รูป 3 หน้า 2
 */
function renderDashboard() {
    const container = document.getElementById('view-dashboard');
    if (!container) return;

    const products = AppState.products;
    const totalProducts = products.length;
    const totalStock = products.reduce((acc, p) => acc + Number(p.stock), 0);
    const lowStockList = products.filter(p => Number(p.stock) <= Number(p.minStock));
    const lowStockCount = lowStockList.length;

    container.innerHTML = `
        <!-- ยินดีต้อนรับตามรูปต้นแบบ -->
        <div class="user-welcome-banner">
            <span>👋</span>
            <span>ยินดีต้อนรับ คุณ กนกวรรณ</span>
            <span>🙏</span>
        </div>

        <!-- หัวข้อ: สรุปสต็อก -->
        <div class="section-badge-title">สรุปสต็อก</div>

        <!-- การ์ด 2 ใบซ้ายขวาตามรูป -->
        <div class="summary-cards-row">
            <div class="summary-card summary-card-blue">
                <div class="summary-card-top">
                    <span>📦</span>
                    <span>สินค้าทั้งหมด</span>
                </div>
                <div class="summary-card-body">
                    <span class="summary-card-number">${totalProducts || 120}</span>
                    <span class="summary-card-unit">รายการ</span>
                </div>
            </div>

            <div class="summary-card summary-card-green">
                <div class="summary-card-top">
                    <span>🔄</span>
                    <span>คงเหลือ</span>
                </div>
                <div class="summary-card-body">
                    <span class="summary-card-number">${totalStock || 850}</span>
                    <span class="summary-card-unit">ชิ้น</span>
                </div>
            </div>
        </div>

        <!-- แถบเตือนสินค้าใกล้หมดตามรูป -->
        <div class="low-stock-banner" onclick="navigateTo('alerts')">
            <div class="low-stock-left">
                <span style="font-size: 1.3rem;">⚠️</span>
                <div>
                    <div class="low-stock-title">สินค้าใกล้หมด</div>
                    <div class="low-stock-desc">รายการสินค้าที่ต้องตรวจสอบ</div>
                </div>
            </div>
            <div class="low-stock-action">
                <span>ดูทั้งหมด</span>
                <span>></span>
            </div>
        </div>

        <!-- หัวข้อ: เมนูหลัก -->
        <div class="section-badge-title" style="margin-top: 6px;">เมนูหลัก</div>

        <!-- 4 กล่องเมนูสีพาสเทลตามรูปต้นแบบ -->
        <div class="main-menu-grid">
            <div class="menu-card-btn menu-btn-green" onclick="navigateTo('products')">
                <span class="menu-btn-icon">📦</span>
                <span class="menu-btn-label">จัดการสินค้า</span>
            </div>

            <div class="menu-card-btn menu-btn-purple" onclick="navigateTo('stock-in')">
                <span class="menu-btn-icon">📦</span>
                <span class="menu-btn-label">สินค้าเข้ารับ</span>
            </div>

            <div class="menu-card-btn menu-btn-indigo" onclick="navigateTo('stock-out')">
                <span class="menu-btn-icon">📦</span>
                <span class="menu-btn-label">เบิกสินค้าออก</span>
            </div>

            <div class="menu-card-btn menu-btn-pink" onclick="navigateTo('reports')">
                <span class="menu-btn-icon">📋</span>
                <span class="menu-btn-label">รายงานสินค้า</span>
            </div>
        </div>
    `;
}

/**
 * หน้าจอที่ 3: รายการสินค้า (Product List) - รูป 3 หน้า 3
 */
function renderProductList() {
    const container = document.getElementById('view-products');
    if (!container) return;

    // หากทำงานผ่าน index.php ให้คงผลลัพธ์ที่ประมวลผลจาก PHP Array ไว้
    if (container.dataset.phpRendered === 'true') {
        return;
    }

    const categories = ['ALL', ...window.MockStore.getCategories()];
    const isAdmin = AppState.currentUser?.role === 'admin';

    container.innerHTML = `
        <div class="screen-subtitle">ค้นหาสินค้า จัดการสต็อกได้อย่างง่าย</div>

        <!-- แถวฟิลเตอร์และปุ่มเพิ่มสินค้าตามรูปต้นแบบ -->
        <div style="display: flex; gap: 8px; margin-bottom: 10px;">
            <div class="btn-pill btn-pill-light-blue" style="font-size: 0.78rem; padding: 7px 12px;">
                📋 รายการสินค้า ∨
            </div>
            <div style="flex: 1; display: flex; gap: 4px;">
                <input type="text" id="product-search-input" class="input-pill" style="padding: 6px 14px; font-size: 0.8rem;" placeholder="ค้นหาชื่อ/รหัสสินค้า..." value="${AppState.searchQuery}">
                <button class="btn-pill btn-pill-blue" style="padding: 6px 12px; font-size: 0.78rem;" onclick="filterAndDisplayProducts()">
                    🔍 ค้นหา
                </button>
            </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <select id="category-filter-select" class="input-pill" style="width: auto; padding: 6px 12px; font-size: 0.78rem; background: #e0f2fe; border-color: #bae6fd; font-weight: 700; color: #0369a1;" onchange="setProductCategoryFilter(this.value)">
                <option value="ALL">📋 เลือกประเภทสินค้า ∨</option>
                ${categories.filter(c => c !== 'ALL').map(c => `
                    <option value="${c}" ${AppState.selectedCategory === c ? 'selected' : ''}>${c}</option>
                `).join('')}
            </select>

            <button class="btn-pill btn-pill-blue" style="padding: 6px 14px; font-size: 0.78rem;" onclick="navigateTo('add-product')">
                ➕ เพิ่มสินค้า
            </button>
        </div>

        <!-- การ์ดสินค้าสีฟ้าตามรูปต้นแบบ -->
        <div id="product-cards-container"></div>
    `;

    const searchInput = document.getElementById('product-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            AppState.searchQuery = e.target.value;
            filterAndDisplayProducts();
        });
    }

    filterAndDisplayProducts();
}

function setProductCategoryFilter(category) {
    AppState.selectedCategory = category;
    renderProductList();
}

function filterAndDisplayProducts() {
    const container = document.getElementById('product-cards-container');
    if (!container) return;

    let filtered = [...AppState.products];

    if (AppState.searchQuery.trim()) {
        const query = AppState.searchQuery.trim().toLowerCase();
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(query) || 
            p.code.toLowerCase().includes(query)
        );
    }

    if (AppState.selectedCategory && AppState.selectedCategory !== 'ALL') {
        filtered = filtered.filter(p => p.category === AppState.selectedCategory);
    }

    if (filtered.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 30px; background: white; border-radius: 20px; color: #64748b;">
                <div style="font-size: 2.5rem; margin-bottom: 8px;">🔍</div>
                <div style="font-weight: 700;">ไม่พบสินค้าที่ค้นหา</div>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map(p => {
        const isHeadphone = p.name.includes('หูฟัง') || p.name.includes('เมาส์') || p.code === 'P002' || p.code === 'P003';
        const itemIcon = isHeadphone ? '🎧' : '📦';

        return `
            <div class="product-card-sky">
                <div class="product-card-sky-top">
                    <div class="product-card-sky-info">
                        <div class="product-card-sky-title">
                            <span>📦</span>
                            <span>${p.name}</span>
                        </div>
                        <div class="product-card-sky-line"><strong>รหัสสินค้า</strong> : ${p.code}</div>
                        <div class="product-card-sky-line"><strong>คงเหลือ</strong> : ${p.stock}</div>
                        <div class="product-card-sky-line"><strong>ประเภทสินค้า</strong> : ${p.category}</div>
                        <div class="product-card-sky-line"><strong>รายละเอียด</strong> : ${p.description || p.location || 'อุปกรณ์สต็อก'}</div>
                    </div>
                    <div class="product-card-sky-img">
                        ${itemIcon}
                    </div>
                </div>
                <div class="product-card-sky-actions">
                    <button class="btn-pill btn-pill-green btn-pill-sm" style="flex: 1;" onclick="viewProductDetail(${p.id})">
                        ✔️ มีสินค้า
                    </button>
                    <button class="btn-pill btn-pill-blue btn-pill-sm" onclick="openEditProductModal(${p.id})">
                        ✏️ แก้ไข
                    </button>
                    <button class="btn-pill btn-pill-red btn-pill-sm" onclick="openDeleteConfirmModal(${p.id})">
                        🗑️ ลบ
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function viewProductDetail(productId) {
    const product = AppState.products.find(p => p.id === productId);
    if (product) {
        AppState.selectedProduct = product;
        navigateTo('product-detail', { productId });
    }
}

/**
 * หน้าจอที่ 4: เพิ่มสินค้า (Add Product) - รูป 3 หน้า 4
 */
function renderAddProduct() {
    const container = document.getElementById('view-add-product');
    if (!container) return;

    const categories = window.MockStore.getCategories();
    const nextCode = `P${String(AppState.products.length + 1).padStart(3, '0')}`;

    container.innerHTML = `
        <div class="screen-subtitle">กรอกข้อมูลให้ครบถ้วน</div>

        <div class="form-card">
            <div class="section-badge-title" style="margin-bottom: 14px;">ข้อมูลสินค้า</div>

            <!-- แบบฟอร์มเพิ่มสินค้า เชื่อมต่อ PHP Form Handler (process_add_product.php) ด้วยวิธี POST -->
            <form id="form-add-product" action="process_add_product.php" method="POST" onsubmit="return handleAddProductSubmit(event)">
                <div class="form-group-pill">
                    <label class="form-label-pill">รหัสสินค้า</label>
                    <input type="text" id="add-code" name="product_code" class="input-pill" placeholder="กรอกรหัสสินค้า" value="${nextCode}" required>
                </div>

                <div class="form-group-pill">
                    <label class="form-label-pill">ชื่อสินค้า</label>
                    <input type="text" id="add-name" name="product_name" class="input-pill" placeholder="กรอกชื่อสินค้า" required>
                </div>

                <div class="form-group-pill">
                    <label class="form-label-pill">ประเภทสินค้า</label>
                    <select id="add-category" name="category" class="input-pill" required>
                        <option value="">เลือกประเภทสินค้า ∨</option>
                        ${categories.map(c => `<option value="${c}">${c}</option>`).join('')}
                    </select>
                </div>

                <div class="form-group-pill">
                    <label class="form-label-pill">ราคา</label>
                    <input type="number" id="add-price" name="price" class="input-pill" placeholder="กรอกราคา" min="0" step="any" required>
                </div>

                <div class="form-group-pill">
                    <label class="form-label-pill">จำนวนสินค้า</label>
                    <input type="number" id="add-stock" name="stock" class="input-pill" placeholder="กรอกจำนวนสินค้า" min="0" step="1" required>
                </div>

                <!-- สถานะสินค้า Radio Pills ตามรูป -->
                <div class="form-group-pill" style="margin-top: 10px;">
                    <label class="form-label-pill">สถานะสินค้า</label>
                    <div class="radio-status-row">
                        <label class="radio-status-label">
                            <input type="radio" name="status" value="active" checked>
                            <span>🟢 ปกติ</span>
                        </label>
                        <label class="radio-status-label">
                            <input type="radio" name="status" value="out">
                            <span>🔴 สินค้าหมด</span>
                        </label>
                    </div>
                </div>

                <div style="display: flex; gap: 10px; margin-top: 20px;">
                    <button type="button" class="btn-pill btn-pill-red" style="flex: 1;" onclick="navigateTo('products')">
                        ยกเลิก
                    </button>
                    <button type="submit" class="btn-pill btn-pill-blue" style="flex: 1.2;">
                        📋 บันทึกสินค้า
                    </button>
                </div>
            </form>
        </div>
    `;
}

function handleAddProductSubmit(e) {
    const codeInput = document.getElementById('add-code');
    const nameInput = document.getElementById('add-name');
    const catInput = document.getElementById('add-category');
    const priceInput = document.getElementById('add-price');
    const stockInput = document.getElementById('add-stock');

    const formData = {
        code: codeInput.value,
        name: nameInput.value,
        category: catInput.value,
        price: priceInput.value,
        stock: stockInput.value,
        minStock: 5
    };

    const validation = window.Validator.validateProductForm(formData, AppState.products);

    if (!validation.isValid) {
        if (e && e.preventDefault) e.preventDefault();
        showToast('⚠️ กรุณากรอกข้อมูลให้ครบถ้วนถูกต้อง', 'danger');
        return false;
    }

    const newProduct = {
        id: Date.now(),
        code: formData.code.trim().toUpperCase(),
        name: formData.name.trim(),
        category: formData.category,
        price: Number(formData.price),
        stock: Number(formData.stock),
        minStock: 5,
        location: 'คลังสินค้าทั่วไป'
    };

    AppState.products.push(newProduct);
    window.MockStore.saveProducts(AppState.products);

    // หากกำลังทำงานบน Web Server (HTTP/HTTPS) เช่น XAMPP ให้ส่ง Form POST ไปยัง PHP Server
    if (window.location.protocol.startsWith('http')) {
        return true; // อนุญาตให้เบราว์เซอร์ส่ง HTTP POST ไปยัง process_add_product.php
    }

    // หากเปิดผ่าน file:/// ให้จำลองการทำงานฝั่งไคลเอนต์ตามเดิม
    if (e && e.preventDefault) e.preventDefault();
    showToast(`✅ [โหมดจำลอง] ตรวจสอบข้อมูลถูกต้อง และเพิ่มใน Mock State เรียบร้อย (ยังไม่มี Backend จริง)`, 'success');
    updateAlertBadge();
    navigateTo('products');
    return false;
}

/**
 * หน้าจอที่ 5: รายละเอียดสินค้า (Product Detail) - รูป 2 หน้า 1
 */
function renderProductDetail(productId) {
    const container = document.getElementById('view-product-detail');
    if (!container) return;

    const product = AppState.products.find(p => p.id === Number(productId)) || AppState.products[0];
    if (!product) return;

    AppState.selectedProduct = product;

    container.innerHTML = `
        <div class="form-card" style="margin-top: 8px;">
            <div class="form-group-pill">
                <label class="form-label-pill">ชื่อสินค้า</label>
                <div class="input-pill input-pill-static">${product.name}</div>
            </div>

            <div class="form-group-pill">
                <label class="form-label-pill">รหัสสินค้า</label>
                <div class="input-pill input-pill-static">${product.code}</div>
            </div>

            <div class="form-group-pill">
                <label class="form-label-pill">ประเภทสินค้า</label>
                <div class="input-pill input-pill-static">${product.category}</div>
            </div>

            <div class="form-group-pill">
                <label class="form-label-pill">ราคา</label>
                <div class="input-pill input-pill-static">${Number(product.price).toLocaleString()}</div>
            </div>

            <div class="form-group-pill" style="margin-bottom: 24px;">
                <label class="form-label-pill">จำนวนคงเหลือ</label>
                <div class="input-pill input-pill-static">${product.stock} ชิ้น</div>
            </div>

            <div style="display: flex; gap: 10px;">
                <button class="btn-pill btn-pill-blue" style="flex: 1;" onclick="openEditProductModal(${product.id})">
                    📝 แก้ไขข้อมูล
                </button>
                <button class="btn-pill btn-pill-red" style="flex: 1;" onclick="openDeleteConfirmModal(${product.id})">
                    🗑️ ลบสินค้า
                </button>
            </div>
        </div>
    `;
}

function openEditProductModal(productId) {
    const product = AppState.products.find(p => p.id === Number(productId));
    if (!product) return;

    const categories = window.MockStore.getCategories();
    const modalContainer = document.getElementById('modal-container');
    if (!modalContainer) return;

    modalContainer.innerHTML = `
        <div class="modal-overlay open">
            <div class="modal-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
                    <h3 style="font-size: 1.05rem; font-weight: 800; color: var(--text-navy);">✏️ แก้ไขข้อมูลสินค้า</h3>
                    <button class="header-icon-btn" onclick="closeModal()">✕</button>
                </div>

                <form onsubmit="handleEditProductSubmit(event, ${product.id})">
                    <div class="form-group-pill">
                        <label class="form-label-pill">รหัสสินค้า</label>
                        <input type="text" id="edit-code" class="input-pill" value="${product.code}">
                    </div>
                    <div class="form-group-pill">
                        <label class="form-label-pill">ชื่อสินค้า</label>
                        <input type="text" id="edit-name" class="input-pill" value="${product.name}">
                    </div>
                    <div class="form-group-pill">
                        <label class="form-label-pill">ประเภทสินค้า</label>
                        <select id="edit-category" class="input-pill">
                            ${categories.map(c => `
                                <option value="${c}" ${c === product.category ? 'selected' : ''}>${c}</option>
                            `).join('')}
                        </select>
                    </div>
                    <div class="form-group-pill">
                        <label class="form-label-pill">ราคา</label>
                        <input type="number" id="edit-price" class="input-pill" value="${product.price}">
                    </div>
                    <div class="form-group-pill">
                        <label class="form-label-pill">จำนวนคงเหลือ</label>
                        <input type="number" id="edit-stock" class="input-pill" value="${product.stock}">
                    </div>
                    <div style="display: flex; gap: 8px; margin-top: 16px;">
                        <button type="button" class="btn-pill btn-pill-red" style="flex: 1;" onclick="closeModal()">ยกเลิก</button>
                        <button type="submit" class="btn-pill btn-pill-blue" style="flex: 1.2;">บันทึกแก้ไข (จำลอง)</button>
                    </div>
                </form>
            </div>
        </div>
    `;
}

function handleEditProductSubmit(e, productId) {
    if (e && e.preventDefault) e.preventDefault();

    const code = document.getElementById('edit-code').value;
    const name = document.getElementById('edit-name').value;
    const category = document.getElementById('edit-category').value;
    const price = document.getElementById('edit-price').value;
    const stock = document.getElementById('edit-stock').value;

    const validation = window.Validator.validateProductForm({ code, name, category, price, stock, minStock: 5 }, AppState.products, productId);

    if (!validation.isValid) {
        showToast('⚠️ กรุณาตรวจสอบข้อมูลให้ถูกต้อง', 'danger');
        return;
    }

    const index = AppState.products.findIndex(p => p.id === productId);
    if (index !== -1) {
        AppState.products[index] = {
            ...AppState.products[index],
            code: code.trim().toUpperCase(),
            name: name.trim(),
            category: category,
            price: Number(price),
            stock: Number(stock)
        };
        window.MockStore.saveProducts(AppState.products);
    }

    closeModal();
    showToast(`✅ [โหมดจำลอง] อัปเดต Mock State สำเร็จ (ยังไม่มี Backend)`, 'success');
    updateAlertBadge();
    renderProductList();
}

function openDeleteConfirmModal(productId) {
    const product = AppState.products.find(p => p.id === Number(productId));
    if (!product) return;

    const modalContainer = document.getElementById('modal-container');
    if (!modalContainer) return;

    modalContainer.innerHTML = `
        <div class="modal-overlay open">
            <div class="modal-card">
                <div style="text-align: center; margin-bottom: 14px;">
                    <div style="font-size: 2.8rem; margin-bottom: 6px;">🗑️</div>
                    <h3 style="font-size: 1.05rem; font-weight: 800; color: var(--status-red);">ยืนยันการลบสินค้า</h3>
                    <p style="font-size: 0.82rem; color: #64748b; margin-top: 4px;">คุณต้องการลบรายการนี้ออกจากระบบจำลองหรือไม่?</p>
                </div>
                <div style="background: #e0f2fe; border-radius: 14px; padding: 10px; margin-bottom: 16px; font-size: 0.82rem; font-weight: 700; color: #0369a1; text-align: center;">
                    [${product.code}] ${product.name}
                </div>
                <div style="display: flex; gap: 8px;">
                    <button class="btn-pill btn-pill-light-blue" style="flex: 1;" onclick="closeModal()">ยกเลิก</button>
                    <button class="btn-pill btn-pill-red" style="flex: 1.2;" onclick="confirmDeleteProduct(${product.id})">ยืนยันลบ (จำลอง)</button>
                </div>
            </div>
        </div>
    `;
}

function confirmDeleteProduct(productId) {
    AppState.products = AppState.products.filter(p => p.id !== productId);
    window.MockStore.saveProducts(AppState.products);
    closeModal();
    showToast(`🗑️ [โหมดจำลอง] ลบสินค้าออกจาก Mock List เรียบร้อย`, 'success');
    updateAlertBadge();
    renderProductList();
}

function closeModal() {
    const modalContainer = document.getElementById('modal-container');
    if (modalContainer) modalContainer.innerHTML = '';
}

/**
 * หน้าจอที่ 6: รับสินค้าเข้า (Stock In) - รูป 2 หน้า 2
 */
function renderStockIn(preselectedId = null) {
    const container = document.getElementById('view-stock-in');
    if (!container) return;

    const products = AppState.products;

    container.innerHTML = `
        <!-- ช่องค้นหาหรือเลือกสินค้าด้านบนตามรูป -->
        <div style="margin-bottom: 12px;">
            <select id="stockin-search-select" class="input-pill" onchange="fillStockInProduct(this.value)">
                <option value="">ค้นหาหรือเลือกสินค้า...</option>
                ${products.map(p => `
                    <option value="${p.id}" ${preselectedId && Number(preselectedId) === p.id ? 'selected' : ''}>
                        [${p.code}] ${p.name} (คงเหลือ: ${p.stock})
                    </option>
                `).join('')}
            </select>
        </div>

        <!-- ฟอร์มการ์ดขาวตามรูปต้นแบบ (เชื่อมต่อ process_stock.php) -->
        <div class="form-card">
            <form id="form-stock-in" action="process_stock.php" method="POST" onsubmit="return handleStockInSubmit(event)">
                <input type="hidden" name="action_type" value="in">

                <div class="form-group-pill">
                    <label class="form-label-pill">รหัสหรือชื่อสินค้า</label>
                    <input type="text" id="stockin-product-name" name="product_name" class="input-pill input-pill-static" readonly placeholder="เลือกสินค้าจากด้านบน" required>
                </div>

                <div class="form-group-pill">
                    <label class="form-label-pill">จำนวนสินค้าที่เข้ารับ</label>
                    <input type="number" id="stockin-qty" name="quantity" class="input-pill" placeholder="กรอกจำนวนสินค้าที่เข้ารับ" min="1" step="1" required>
                </div>

                <div class="form-group-pill">
                    <label class="form-label-pill">วันที่รับสินค้า</label>
                    <input type="text" id="stockin-date" name="date" class="input-pill" value="06/11/2569">
                </div>

                <div class="form-group-pill" style="margin-bottom: 22px;">
                    <label class="form-label-pill">เหตุผล</label>
                    <input type="text" id="stockin-reason" name="reason" class="input-pill" placeholder="ระบุหมายเหตุ(ถ้ามี)...">
                </div>

                <div style="display: flex; gap: 10px;">
                    <button type="submit" class="btn-pill btn-pill-blue" style="flex: 1.2;">
                        📄 บันทึก
                    </button>
                    <button type="button" class="btn-pill btn-pill-red" style="flex: 1;" onclick="navigateTo('dashboard')">
                        ❌ ยกเลิก
                    </button>
                </div>
            </form>
        </div>
    `;

    if (preselectedId) {
        fillStockInProduct(preselectedId);
    }
}

function fillStockInProduct(productId) {
    const p = AppState.products.find(item => item.id === Number(productId));
    const nameInput = document.getElementById('stockin-product-name');
    if (nameInput) {
        nameInput.value = p ? `[${p.code}] ${p.name}` : '';
    }
}

function handleStockInSubmit(e) {
    const select = document.getElementById('stockin-search-select');
    const qtyInput = document.getElementById('stockin-qty');
    const dateInput = document.getElementById('stockin-date');
    const reasonInput = document.getElementById('stockin-reason');

    if (!select.value) {
        if (e && e.preventDefault) e.preventDefault();
        showToast('⚠️ กรุณาเลือกสินค้าที่ต้องการรับเข้า', 'danger');
        return false;
    }

    const qty = parseInt(qtyInput.value) || 0;
    if (qty <= 0) {
        if (e && e.preventDefault) e.preventDefault();
        showToast('⚠️ กรุณากรอกจำนวนที่เข้ารับให้มากกว่า 0', 'danger');
        return false;
    }

    const product = AppState.products.find(p => p.id === Number(select.value));
    if (product) {
        product.stock += qty;
        window.MockStore.saveProducts(AppState.products);

        AppState.transactions.unshift({
            id: `TXN-${Date.now().toString().slice(-4)}`,
            date: dateInput.value,
            type: 'IN',
            productCode: product.code,
            productName: product.name,
            quantity: qty,
            operator: 'คุณ กนกวรรณ',
            note: reasonInput.value || 'รับสินค้าเข้าคลัง'
        });
        window.MockStore.saveTransactions(AppState.transactions);
    }

    // หากรันบน Web Server ให้ส่ง HTTP POST ต่อไปยัง PHP
    if (window.location.protocol.startsWith('http')) {
        return true;
    }

    if (e && e.preventDefault) e.preventDefault();
    showToast(`✅ [โหมดจำลอง] จำลองบันทึกรับเข้า "${product.name}" +${qty} ชิ้น เรียบร้อย`, 'success');
    updateAlertBadge();
    navigateTo('products');
    return false;
}

/**
 * หน้าจอที่ 7: เบิกสินค้าออก (Stock Out) - รูป 2 หน้า 3
 */
function renderStockOut(preselectedId = null) {
    const container = document.getElementById('view-stock-out');
    if (!container) return;

    const products = AppState.products;
    AppState.stockOutQty = 1;

    container.innerHTML = `
        <!-- ค้นหาหรือเลือกสินค้าตามรูป -->
        <div style="margin-bottom: 12px;">
            <select id="stockout-search-select" class="input-pill" onchange="fillStockOutProduct(this.value)">
                <option value="">🔍 ค้นหาหรือเลือกสินค้า...</option>
                ${products.map(p => `
                    <option value="${p.id}" ${preselectedId && Number(preselectedId) === p.id ? 'selected' : ''}>
                        [${p.code}] ${p.name} (คงเหลือ: ${p.stock})
                    </option>
                `).join('')}
            </select>
        </div>

        <div class="form-card">
            <!-- เชื่อมต่อ process_stock.php ด้วยวิธี POST -->
            <form id="form-stock-out" action="process_stock.php" method="POST" onsubmit="return handleStockOutSubmit(event)">
                <input type="hidden" name="action_type" value="out">

                <div class="form-group-pill">
                    <label class="form-label-pill">☰ รหัสหรือชื่อสินค้า</label>
                    <input type="text" id="stockout-product-name" name="product_name" class="input-pill input-pill-static" readonly placeholder="เลือกสินค้า" required>
                </div>

                <div class="form-group-pill">
                    <div style="display: flex; align-items: center; justify-content: space-between; padding: 4px 0;">
                        <span class="form-label-pill" style="margin: 0;">📦 จำนวนคงเหลือ :</span>
                        <span id="stockout-current-badge" class="btn-pill btn-pill-light-blue btn-pill-sm">0 ชิ้น</span>
                    </div>
                </div>

                <!-- Stepper จำนวนที่เบิก: ➕ 1 ➖ ชิ้น ตามรูปต้นแบบ -->
                <div class="form-group-pill">
                    <label class="form-label-pill">📦 จำนวนที่เบิก</label>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <button type="button" class="stepper-btn stepper-btn-plus" onclick="adjustStockOutQty(1)">➕</button>
                        <input type="number" id="stockout-qty-input" name="quantity" class="stepper-value-input" value="1" min="1" onchange="validateStepperQty()" required>
                        <button type="button" class="stepper-btn stepper-btn-minus" onclick="adjustStockOutQty(-1)">➖</button>
                        <span style="font-weight: 700; color: var(--text-navy);">ชิ้น</span>
                    </div>
                </div>

                <div class="form-group-pill" style="margin-bottom: 22px;">
                    <label class="form-label-pill">🏷️ เหตุผล / หมายเหตุ</label>
                    <input type="text" id="stockout-reason" name="reason" class="input-pill" placeholder="ระบุหมายเหตุ(ถ้ามี)...">
                </div>

                <div style="display: flex; gap: 10px;">
                    <button type="submit" class="btn-pill btn-pill-blue" style="flex: 1.2;">
                        ✔️ ยืนยันเบิก
                    </button>
                    <button type="button" class="btn-pill btn-pill-red" style="flex: 1;" onclick="resetStockOutForm()">
                        🔄 ล้างข้อมูล
                    </button>
                </div>
            </form>
        </div>
    `;

    if (preselectedId) {
        fillStockOutProduct(preselectedId);
    }
}

function fillStockOutProduct(productId) {
    const p = AppState.products.find(item => item.id === Number(productId));
    const nameInput = document.getElementById('stockout-product-name');
    const badge = document.getElementById('stockout-current-badge');
    if (nameInput && badge) {
        nameInput.value = p ? `[${p.code}] ${p.name}` : '';
        badge.textContent = p ? `${p.stock} ชิ้น` : '0 ชิ้น';
    }
}

function adjustStockOutQty(delta) {
    const input = document.getElementById('stockout-qty-input');
    if (!input) return;
    let val = (parseInt(input.value) || 1) + delta;
    if (val < 1) val = 1;
    input.value = val;
    validateStepperQty();
}

function validateStepperQty() {
    const select = document.getElementById('stockout-search-select');
    const input = document.getElementById('stockout-qty-input');
    if (!select || !input || !select.value) return;

    const product = AppState.products.find(p => p.id === Number(select.value));
    if (product && parseInt(input.value) > product.stock) {
        showToast(`⚠️ ไม่สามารถเบิกเกินคงเหลือได้ (คงเหลือ ${product.stock} ชิ้น)`, 'danger');
        input.value = product.stock;
    }
}

function resetStockOutForm() {
    renderStockOut();
}

function handleStockOutSubmit(e) {
    const select = document.getElementById('stockout-search-select');
    const qtyInput = document.getElementById('stockout-qty-input');
    const reasonInput = document.getElementById('stockout-reason');

    if (!select.value) {
        if (e && e.preventDefault) e.preventDefault();
        showToast('⚠️ กรุณาเลือกสินค้าที่ต้องการเบิกออก', 'danger');
        return false;
    }

    const product = AppState.products.find(p => p.id === Number(select.value));
    const qty = parseInt(qtyInput.value) || 0;

    if (qty > product.stock) {
        if (e && e.preventDefault) e.preventDefault();
        showToast(`⚠️ จำนวนที่เบิกเกินกว่าสินค้าคงเหลือ (${product.stock} ชิ้น)`, 'danger');
        return false;
    }

    product.stock -= qty;
    window.MockStore.saveProducts(AppState.products);

    AppState.transactions.unshift({
        id: `TXN-${Date.now().toString().slice(-4)}`,
        date: '06/11/2569',
        type: 'OUT',
        productCode: product.code,
        productName: product.name,
        quantity: qty,
        operator: 'คุณ กนกวรรณ',
        note: reasonInput.value || 'เบิกสินค้าออกจากคลัง'
    });
    window.MockStore.saveTransactions(AppState.transactions);

    // หากรันบน Web Server ให้ส่ง HTTP POST ต่อไปยัง PHP
    if (window.location.protocol.startsWith('http')) {
        return true;
    }

    if (e && e.preventDefault) e.preventDefault();
    showToast(`✅ [โหมดจำลอง] เบิก "${product.name}" สำเร็จ -${qty} ชิ้น (คงเหลือ ${product.stock})`, 'success');
    updateAlertBadge();
    navigateTo('products');
    return false;
}

/**
 * หน้าจอที่ 8: แจ้งเตือนสินค้าใกล้หมด (Low Stock Alert) - รูป 2 หน้า 4
 */
function renderLowStockAlerts() {
    const container = document.getElementById('view-alerts');
    if (!container) return;

    const lowStockItems = AppState.products.filter(p => Number(p.stock) <= Number(p.minStock));

    container.innerHTML = `
        <!-- แถบเตือนด้านบนตามรูปต้นแบบ -->
        <div style="background-color: #ffedd5; border: 1px solid #fed7aa; border-radius: 18px; padding: 12px; margin-bottom: 14px; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 1.4rem;">⚠️</span>
            <div>
                <div style="font-weight: 800; font-size: 0.88rem; color: #9a3412;">รายการที่ควรสั่งซื้อเพิ่ม</div>
                <div style="font-size: 0.74rem; color: #c2410c;">สินค้าที่เหลือน้อยกว่า หรือเท่ากับ 5 ชิ้น</div>
            </div>
        </div>

        <!-- รายการการ์ดสินค้าใกล้หมดตามรูปต้นแบบ -->
        ${lowStockItems.map(p => {
            const isHeadphone = p.name.includes('หูฟัง') || p.code === 'P002';
            return `
                <div class="product-card-sky" style="background: white; border-color: #bae6fd; margin-bottom: 12px;">
                    <div class="product-card-sky-top">
                        <div class="product-card-sky-info">
                            <div class="product-card-sky-title" style="color: var(--text-navy); font-size: 1rem;">
                                ${p.name}
                            </div>
                            <div class="product-card-sky-line" style="font-size: 0.84rem; margin-top: 4px;">
                                เหลือ <strong style="color: var(--status-red);">${p.stock} ชิ้น</strong>
                            </div>
                            <div class="product-card-sky-line" style="font-size: 0.84rem;">
                                ค่าขั้นต่ำ <strong>${p.minStock} ชิ้น</strong>
                            </div>
                        </div>
                        <div class="product-card-sky-img" style="background: #e0f2fe;">
                            ${isHeadphone ? '🎧' : '📦'}
                        </div>
                    </div>
                    <div style="display: flex; gap: 6px; margin-top: 8px;">
                        <button class="btn-pill btn-pill-blue btn-pill-sm" style="flex: 1;" onclick="navigateTo('stock-in', { productId: ${p.id} })">
                            📥 รับเข้าด่วน
                        </button>
                    </div>
                </div>
            `;
        }).join('')}

        <!-- แถบล่างตามรูป -->
        <div style="background: white; border-radius: 16px; padding: 10px 14px; display: flex; align-items: center; gap: 8px; margin-top: 14px; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
            <span style="color: var(--status-green); font-size: 1.1rem;">✔️</span>
            <span style="font-size: 0.78rem; font-weight: 700; color: var(--text-navy);">ตรวจสอบสต็อกสินค้าเพื่อป้องกันการขาดสต็อก</span>
        </div>
    `;
}

/**
 * หน้าจอที่ 9: รายงานสินค้า (Reports) - รูป 1 หน้า 1
 */
function renderReports() {
    const container = document.getElementById('view-reports');
    if (!container) return;

    container.innerHTML = `
        <!-- ช่วงวันที่ตามรูปต้นแบบ -->
        <div style="margin-bottom: 12px;">
            <div class="form-label-pill">📅 ช่วงวันที่</div>
            <div style="display: flex; gap: 8px;">
                <input type="text" class="input-pill" style="flex: 1; text-align: center;" value="13/08/2569 📅">
                <input type="text" class="input-pill" style="flex: 1; text-align: center;" value="15/09/2569 📅">
            </div>
        </div>

        <!-- ตัวกรองหมวดหมู่ และค้นหา -->
        <div style="display: flex; gap: 8px; margin-bottom: 12px;">
            <select class="input-pill" style="flex: 1; font-weight: 700; color: var(--text-navy);">
                <option>📦 ทุกหมวดหมู่ ∨</option>
            </select>
            <input type="text" class="input-pill" style="flex: 1;" placeholder="🔍 ค้นหา...">
        </div>

        <!-- ตารางข้อมูลตามรูปต้นแบบ -->
        <div class="sky-table-container">
            <table class="sky-table">
                <thead>
                    <tr>
                        <th style="width: 38px; text-align: center;">ลำดับ</th>
                        <th>ชื่อสินค้า</th>
                        <th style="text-align: right;">คงเหลือ</th>
                        <th style="text-align: right;">ยอดขาย</th>
                        <th style="text-align: right;">มูลค่าโดยประมาณ</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="text-align: center;">1</td>
                        <td style="font-weight: 700;">สินค้า A</td>
                        <td style="text-align: right;">50</td>
                        <td style="text-align: right;">20</td>
                        <td style="text-align: right; font-weight: 700;">12,000</td>
                    </tr>
                    <tr>
                        <td style="text-align: center;">2</td>
                        <td style="font-weight: 700;">สินค้า B</td>
                        <td style="text-align: right;">30</td>
                        <td style="text-align: right;">10</td>
                        <td style="text-align: right; font-weight: 700;">8,500</td>
                    </tr>
                    <tr>
                        <td style="text-align: center;">3</td>
                        <td style="font-weight: 700;">สินค้า C</td>
                        <td style="text-align: right;">20</td>
                        <td style="text-align: right;">5</td>
                        <td style="text-align: right; font-weight: 700;">6,750</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- สรุปยอดสินค้าพร้อม Donut Chart ตามรูปต้นแบบ -->
        <div class="form-card" style="padding: 14px; margin-bottom: 10px;">
            <div class="section-badge-title">📋 สรุปยอดสินค้า</div>

            <div class="donut-chart-container">
                <div style="position: relative; width: 140px; height: 140px;">
                    <svg width="140" height="140" viewBox="0 0 100 100" class="donut-svg">
                        <!-- Segment 1: Blue -->
                        <circle cx="50" cy="50" r="38" fill="transparent" stroke="#0066cc" stroke-width="15" stroke-dasharray="80 160" stroke-dashoffset="0"></circle>
                        <!-- Segment 2: Green -->
                        <circle cx="50" cy="50" r="38" fill="transparent" stroke="#22c55e" stroke-width="15" stroke-dasharray="80 160" stroke-dashoffset="-80"></circle>
                        <!-- Segment 3: Orange -->
                        <circle cx="50" cy="50" r="38" fill="transparent" stroke="#f97316" stroke-width="15" stroke-dasharray="78 160" stroke-dashoffset="-160"></circle>
                    </svg>
                    <!-- Center Text: 120 ทั้งหมด -->
                    <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center;">
                        <div style="font-size: 1.4rem; font-weight: 800; color: var(--text-navy); line-height: 1;">120</div>
                        <div style="font-size: 0.72rem; color: #64748b; font-weight: 600;">ทั้งหมด</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * หน้าจอที่ 10: จัดการผู้ใช้งาน (admin) - รูป 1 หน้า 2
 */
function renderUserManagement() {
    const container = document.getElementById('view-users');
    if (!container) return;

    container.innerHTML = `
        <!-- แถวปุ่มเพิ่มผู้ใช้งานและค้นหาตามรูปต้นแบบ -->
        <div style="display: flex; gap: 8px; margin-bottom: 14px;">
            <button class="btn-pill btn-pill-blue" style="font-size: 0.78rem; padding: 7px 12px; white-space: nowrap;" onclick="showToast('ℹ️ [โหมดจำลอง] ฟังก์ชันเพิ่มผู้ใช้งาน', 'info')">
                👤+ เพิ่มผู้ใช้งาน
            </button>
            <input type="text" class="input-pill" style="padding: 6px 14px; font-size: 0.8rem;" placeholder="🔍 ค้นหาผู้ใช้งาน...">
        </div>

        <!-- ตารางผู้ใช้งานตามรูปต้นแบบเป๊ะๆ -->
        <div class="sky-table-container">
            <table class="sky-table">
                <thead>
                    <tr>
                        <th style="width: 32px; text-align: center;">ลำดับ</th>
                        <th>ชื่อผู้ใช้</th>
                        <th>บทบาท</th>
                        <th>สถานะ</th>
                        <th style="text-align: center;">จัดการ</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="text-align: center;">1</td>
                        <td style="font-weight: 700;">กนกวรรณ แก้วหนู</td>
                        <td><span class="btn-pill btn-pill-blue" style="padding: 2px 8px; font-size: 0.68rem;">ผู้ดูแลระบบ</span></td>
                        <td><span style="color: var(--status-green); font-weight: 700;">🟢 ใช้งาน</span></td>
                        <td style="text-align: center;">
                            <button style="border: none; background: #0066cc; color: white; border-radius: 4px; padding: 2px 5px; cursor: pointer;">✏️</button>
                            <button style="border: none; background: #ef4444; color: white; border-radius: 4px; padding: 2px 5px; cursor: pointer;">🗑️</button>
                        </td>
                    </tr>
                    <tr>
                        <td style="text-align: center;">2</td>
                        <td style="font-weight: 700;">สุภาวดี ใจดี</td>
                        <td><span class="btn-pill btn-pill-light-blue" style="padding: 2px 8px; font-size: 0.68rem;">เจ้าหน้าที่</span></td>
                        <td><span style="color: var(--status-green); font-weight: 700;">🟢 ใช้งาน</span></td>
                        <td style="text-align: center;">
                            <button style="border: none; background: #0066cc; color: white; border-radius: 4px; padding: 2px 5px; cursor: pointer;">✏️</button>
                            <button style="border: none; background: #ef4444; color: white; border-radius: 4px; padding: 2px 5px; cursor: pointer;">🗑️</button>
                        </td>
                    </tr>
                    <tr>
                        <td style="text-align: center;">3</td>
                        <td style="font-weight: 700;">ณัฐพล พรหมทอง</td>
                        <td><span class="btn-pill btn-pill-light-blue" style="padding: 2px 8px; font-size: 0.68rem;">เจ้าหน้าที่</span></td>
                        <td><span style="color: var(--status-red); font-weight: 700;">🔴 ระงับการใช้งาน</span></td>
                        <td style="text-align: center;">
                            <button style="border: none; background: #0066cc; color: white; border-radius: 4px; padding: 2px 5px; cursor: pointer;">✏️</button>
                            <button style="border: none; background: #ef4444; color: white; border-radius: 4px; padding: 2px 5px; cursor: pointer;">🗑️</button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
}

/**
 * Event Listeners & Utilities
 */
function setupEventListeners() {
    const resetBtn = document.getElementById('btn-reset-mock');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm('ต้องการรีเซ็ตข้อมูลจำลองกลับเป็นค่าเริ่มต้นหรือไม่?')) {
                const data = window.MockStore.resetAll();
                AppState.products = data.products;
                AppState.transactions = data.transactions;
                showToast('🔄 รีเซ็ตข้อมูลจำลองกลับเป็นค่าเริ่มต้นแล้ว', 'info');
                updateAlertBadge();
                navigateTo(AppState.currentView);
            }
        });
    }

    const backBtn = document.getElementById('btn-header-back');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            if (AppState.previousView && AppState.previousView !== AppState.currentView) {
                navigateTo(AppState.previousView);
            } else {
                navigateTo('dashboard');
            }
        });
    }
}

function showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div style="flex: 1;">${message}</div>
        <button style="background: none; border: none; color: white; cursor: pointer; font-size: 1rem; margin-left: 8px;" onclick="this.parentElement.remove()">✕</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        if (toast && toast.parentElement) {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.25s ease';
            setTimeout(() => toast.remove(), 250);
        }
    }, 4000);
}

function updateUserUI() {
    const user = AppState.currentUser;
    const drawerUser = document.getElementById('drawer-user-info');
    if (drawerUser && user) {
        drawerUser.innerHTML = `
            <div style="font-weight: 800; color: white;">${user.fullName}</div>
            <div style="font-size: 0.72rem; color: #dbeafe;">${user.roleLabel}</div>
        `;
    }
}

function updateAlertBadge() {
    const bellDot = document.getElementById('header-bell-dot');
    const lowStockCount = AppState.products.filter(p => Number(p.stock) <= Number(p.minStock)).length;
    if (bellDot) {
        bellDot.style.display = lowStockCount > 0 ? 'block' : 'none';
    }
}

window.navigateTo = navigateTo;
window.showToast = showToast;
window.quickLogin = quickLogin;
window.openEditProductModal = openEditProductModal;
window.openDeleteConfirmModal = openDeleteConfirmModal;
window.confirmDeleteProduct = confirmDeleteProduct;
window.closeModal = closeModal;
window.viewProductDetail = viewProductDetail;
window.setProductCategoryFilter = setProductCategoryFilter;
window.filterAndDisplayProducts = filterAndDisplayProducts;
window.fillStockInProduct = fillStockInProduct;
window.fillStockOutProduct = fillStockOutProduct;
window.adjustStockOutQty = adjustStockOutQty;
window.validateStepperQty = validateStepperQty;
window.resetStockOutForm = resetStockOutForm;
