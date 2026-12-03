<?php
/**
 * ====================================================================
 * ระบบจัดการสต็อกสินค้า (Inventory Management System)
 * File: index.php
 * วัตถุประสงค์: หน้าจอหลักของระบบ รองรับการทำงานทั้งบน Web Server (XAMPP / PHP)
 * และส่งข้อมูลไปยัง PHP Form Handlers
 * ====================================================================
 */

if (!headers_sent()) {
    header('Content-Type: text/html; charset=UTF-8');
}

// ข้อมูลสินค้าจำลองใน PHP Array (ไม่ใช้ฐานข้อมูล)
$php_products = [
    [
        'id' => 1,
        'code' => 'P001',
        'name' => 'กระดาษ A4 80 แกรม Double A',
        'category' => 'เครื่องเขียนและอุปกรณ์สำนักงาน',
        'price' => 135,
        'stock' => 25,
        'minStock' => 10,
        'location' => 'ชั้นวาง A-01',
        'description' => 'กระดาษถ่ายเอกสารคุณภาพสูง ขนาด A4 หนา 80 แกรม 500 แผ่น/รีม'
    ],
    [
        'id' => 2,
        'code' => 'P002',
        'name' => 'ปากกาลูกลื่น 0.5mm น้ำเงิน (กล่อง 12 ด้าม)',
        'category' => 'เครื่องเขียนและอุปกรณ์สำนักงาน',
        'price' => 95,
        'stock' => 4,
        'minStock' => 10,
        'location' => 'ชั้นวาง A-03',
        'description' => 'ปากกาลูกลื่นเขียนลื่น หมึกสีน้ำเงิน บรรจุ 12 ด้ามต่อกล่อง'
    ],
    [
        'id' => 3,
        'code' => 'P003',
        'name' => 'เมาส์ไร้สาย Wireless Mouse Logitech M170',
        'category' => 'อุปกรณ์คอมพิวเตอร์และไอที',
        'price' => 320,
        'stock' => 12,
        'minStock' => 5,
        'location' => 'ชั้นวาง B-02',
        'description' => 'เมาส์ไร้สายเชื่อมต่อ 2.4GHz ระยะ 10 เมตร แบตเตอรี่ AA 1 ก้อน'
    ],
    [
        'id' => 4,
        'code' => 'P004',
        'name' => 'คีย์บอร์ด USB Full-size HP KM100',
        'category' => 'อุปกรณ์คอมพิวเตอร์และไอที',
        'price' => 290,
        'stock' => 2,
        'minStock' => 5,
        'location' => 'ชั้นวาง B-02',
        'description' => 'คีย์บอร์ดมาตรฐานกันน้ำ ปุ่มสัมผัสนุ่ม สกรีนอักษรไทย-อังกฤษ'
    ],
    [
        'id' => 5,
        'code' => 'P005',
        'name' => 'สายแลน CAT6 UTP Patch Cord 3 เมตร',
        'category' => 'อุปกรณ์คอมพิวเตอร์และไอที',
        'price' => 85,
        'stock' => 40,
        'minStock' => 15,
        'location' => 'ชั้นวาง B-04',
        'description' => 'สายแลนสำเร็จรูป RJ45 มาตรฐาน CAT6 ความเร็วสูงสุด 1Gbps'
    ],
    [
        'id' => 6,
        'code' => 'P006',
        'name' => 'ปลั๊กไฟ 4 ช่อง 4 สวิตช์ 3 เมตร มอก.',
        'category' => 'เครื่องใช้ไฟฟ้าและอิเล็กทรอนิกส์',
        'price' => 250,
        'stock' => 3,
        'minStock' => 6,
        'location' => 'ชั้นวาง C-01',
        'description' => 'รางปลั๊กไฟป้องกันไฟกระชาก สายไฟมาตรฐาน มอก. ความยาว 3 เมตร'
    ],
    [
        'id' => 7,
        'code' => 'P007',
        'name' => 'กล่องพัสดุ เบอร์ 00 (แพ็ค 20 ใบ)',
        'category' => 'วัสดุสิ้นเปลืองและบรรจุภัณฑ์',
        'price' => 70,
        'stock' => 150,
        'minStock' => 30,
        'location' => 'คลังสินค้า โซน D-01',
        'description' => 'กล่องลูกฟูก 3 ชั้น ขนาด 9.5 x 14 x 6 ซม.'
    ],
    [
        'id' => 8,
        'code' => 'P008',
        'name' => 'เทปใสปิดกล่อง 2 นิ้ว x 100 หลา (แพ็ค 6 ม้วน)',
        'category' => 'วัสดุสิ้นเปลืองและบรรจุภัณฑ์',
        'price' => 160,
        'stock' => 0,
        'minStock' => 8,
        'location' => 'คลังสินค้า โซน D-02',
        'description' => 'เทปโอพีพีเหนียวพิเศษ ทนความชื้น กาวอะคริลิค'
    ]
];

/**
 * ตรวจสอบว่าชื่อสินค้ามีคำค้นหาอยู่หรือไม่ (ไม่ต้องพิมพ์ครบทั้งคำ และไม่สนใจตัวพิมพ์เล็ก-ใหญ่)
 */
if (!function_exists('matchProductName')) {
    function matchProductName(string $productName, string $keyword): bool
    {
        if ($keyword === '') {
            return true;
        }
        if (function_exists('mb_stripos')) {
            return mb_stripos($productName, $keyword, 0, 'UTF-8') !== false;
        }
        return stripos($productName, $keyword) !== false;
    }
}

$search_query = trim($_GET['q'] ?? '');
$filtered_php_products = array_values(array_filter(
    $php_products,
    function (array $item) use ($search_query): bool {
        return matchProductName($item['name'], $search_query);
    }
));
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <meta name="description" content="ระบบจัดการสต็อกสินค้า (Inventory Management System) - Sky Blue Pastel Mobile Web App with PHP Backend Handlers">
    <title>ระบบจัดการสต็อกสินค้า (PHP Edition)</title>
    
    <!-- CSS Stylesheets -->
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/components.css">
    <link rel="stylesheet" href="css/responsive.css">
</head>
<body>

    <div class="app-container">
        <!-- Phone Shell Mockup -->
        <div class="app-shell">
            
            <!-- Dynamic Island Notch -->
            <div class="phone-notch"></div>

            <!-- Prototype Notice Banner (โหมดจำลองตามข้อกำหนด) -->
            <div class="prototype-notice-banner">
                <span>🐘 <strong>PHP Environment:</strong> รองรับการส่ง Form ไปประมวลผลที่ PHP Server</span>
                <button id="btn-reset-mock" class="reset-mock-link" title="รีเซ็ตข้อมูลทดสอบ">🔄 รีเซ็ต</button>
            </div>

            <!-- Top Header Bar -->
            <header class="app-header">
                <div class="header-left">
                    <button id="btn-open-menu" class="header-icon-btn" aria-label="เปิดเมนู">
                        <span>☰</span>
                    </button>
                    <button id="btn-header-back" class="header-icon-btn" style="display: none;" aria-label="ย้อนกลับ">
                        <span>←</span>
                    </button>
                </div>

                <div class="header-title-wrapper">
                    <div id="header-title" class="header-title">ระบบจัดการสต็อก</div>
                </div>

                <div class="header-right">
                    <button id="btn-header-bell" class="header-icon-btn header-badge-bell" onclick="navigateTo('alerts')" aria-label="การแจ้งเตือน">
                        <span>🔔</span>
                        <span id="header-bell-dot" class="header-badge-dot"></span>
                    </button>
                    <button id="btn-header-user" class="header-icon-btn" onclick="navigateTo('users')" aria-label="ผู้ใช้งาน">
                        <span>👤</span>
                    </button>
                </div>
            </header>

            <!-- Main Scrollable Content Area -->
            <main class="app-main">
                <!-- 1. เข้าสู่ระบบ (Login) -->
                <section id="view-login" class="app-view"></section>

                <!-- 2. หน้าหลัก (Dashboard) -->
                <section id="view-dashboard" class="app-view active"></section>

                <!-- 3. รายการสินค้า (Product List - PHP Array Search) -->
                <section id="view-products" class="app-view" data-php-rendered="true">
                    <div class="screen-subtitle">ค้นหาสินค้าจากข้อมูล PHP Array (พิมพ์ชื่อบางส่วนได้)</div>

                    <!-- ช่องค้นหาจาก PHP Array ด้วยวิธี GET -->
                    <form method="GET" action="index.php#products" style="display: flex; gap: 6px; margin-bottom: 10px;">
                        <input
                            type="text"
                            id="php-product-search-input"
                            name="q"
                            class="input-pill"
                            style="flex: 1; padding: 8px 14px; font-size: 0.82rem;"
                            placeholder="ค้นหาชื่อสินค้า (เช่น กระดาษ, เมาส์, A4)..."
                            value="<?php echo htmlspecialchars($search_query, ENT_QUOTES, 'UTF-8'); ?>"
                        >
                        <button type="submit" class="btn-pill btn-pill-blue" style="padding: 8px 14px; font-size: 0.8rem; white-space: nowrap;">
                            🔍 ค้นหา
                        </button>
                        <?php if ($search_query !== ''): ?>
                            <a href="index.php#products" class="btn-pill btn-pill-light-blue" style="padding: 8px 12px; font-size: 0.78rem; white-space: nowrap;">
                                ล้าง
                            </a>
                        <?php endif; ?>
                    </form>

                    <!-- แถวสรุปจำนวนและปุ่มเพิ่มสินค้า -->
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; gap: 8px;">
                        <div class="btn-pill btn-pill-light-blue" style="font-size: 0.76rem; padding: 6px 12px;">
                            📦 พบ <?php echo count($filtered_php_products); ?> / <?php echo count($php_products); ?> รายการ
                        </div>

                        <button type="button" class="btn-pill btn-pill-blue" style="padding: 6px 14px; font-size: 0.78rem;" onclick="navigateTo('add-product')">
                            ➕ เพิ่มสินค้า
                        </button>
                    </div>

                    <?php if ($search_query !== ''): ?>
                        <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 14px; padding: 8px 12px; margin-bottom: 12px; font-size: 0.78rem; color: #1e40af;">
                            🔎 ผลการค้นหาจาก PHP Array สำหรับ: <strong>"<?php echo htmlspecialchars($search_query, ENT_QUOTES, 'UTF-8'); ?>"</strong>
                        </div>
                    <?php endif; ?>

                    <!-- การ์ดสินค้าสีฟ้าจาก PHP Array -->
                    <div id="product-cards-container">
                        <?php if (empty($filtered_php_products)): ?>
                            <div style="text-align: center; padding: 30px; background: white; border-radius: 20px; color: #64748b;">
                                <div style="font-size: 2.5rem; margin-bottom: 8px;">🔍</div>
                                <div style="font-weight: 700; margin-bottom: 6px;">ไม่พบสินค้าที่ค้นหา</div>
                                <div style="font-size: 0.78rem; margin-bottom: 12px;">
                                    ไม่พบรายการที่มีคำว่า "<?php echo htmlspecialchars($search_query, ENT_QUOTES, 'UTF-8'); ?>" ในชื่อสินค้า
                                </div>
                                <a href="index.php#products" class="btn-pill btn-pill-light-blue btn-pill-sm">
                                    แสดงสินค้าทั้งหมด
                                </a>
                            </div>
                        <?php else: ?>
                            <?php foreach ($filtered_php_products as $p): ?>
                                <?php
                                    $isHeadphone = (strpos($p['name'], 'หูฟัง') !== false)
                                        || (strpos($p['name'], 'เมาส์') !== false)
                                        || $p['code'] === 'P002'
                                        || $p['code'] === 'P003';
                                    $itemIcon = $isHeadphone ? '🎧' : '📦';
                                ?>
                                <div class="product-card-sky">
                                    <div class="product-card-sky-top">
                                        <div class="product-card-sky-info">
                                            <div class="product-card-sky-title">
                                                <span>📦</span>
                                                <span><?php echo htmlspecialchars($p['name'], ENT_QUOTES, 'UTF-8'); ?></span>
                                            </div>
                                            <div class="product-card-sky-line"><strong>รหัสสินค้า</strong> : <?php echo htmlspecialchars($p['code'], ENT_QUOTES, 'UTF-8'); ?></div>
                                            <div class="product-card-sky-line"><strong>คงเหลือ</strong> : <?php echo (int)$p['stock']; ?></div>
                                            <div class="product-card-sky-line"><strong>ประเภทสินค้า</strong> : <?php echo htmlspecialchars($p['category'], ENT_QUOTES, 'UTF-8'); ?></div>
                                            <div class="product-card-sky-line"><strong>รายละเอียด</strong> : <?php echo htmlspecialchars($p['description'] ?: $p['location'], ENT_QUOTES, 'UTF-8'); ?></div>
                                        </div>
                                        <div class="product-card-sky-img">
                                            <?php echo $itemIcon; ?>
                                        </div>
                                    </div>
                                    <div class="product-card-sky-actions">
                                        <button type="button" class="btn-pill btn-pill-green btn-pill-sm" style="flex: 1;" onclick="viewProductDetail(<?php echo (int)$p['id']; ?>)">
                                            ✔️ มีสินค้า
                                        </button>
                                        <button type="button" class="btn-pill btn-pill-blue btn-pill-sm" onclick="openEditProductModal(<?php echo (int)$p['id']; ?>)">
                                            ✏️ แก้ไข
                                        </button>
                                        <button type="button" class="btn-pill btn-pill-red btn-pill-sm" onclick="openDeleteConfirmModal(<?php echo (int)$p['id']; ?>)">
                                            🗑️ ลบ
                                        </button>
                                    </div>
                                </div>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </div>
                </section>

                <!-- 4. เพิ่มสินค้า (Add Product) -->
                <section id="view-add-product" class="app-view"></section>

                <!-- 5. รายละเอียดสินค้า (Product Detail) -->
                <section id="view-product-detail" class="app-view"></section>

                <!-- 6. รับสินค้าเข้า (Stock In) -->
                <section id="view-stock-in" class="app-view"></section>

                <!-- 7. เบิกสินค้าออก (Stock Out) -->
                <section id="view-stock-out" class="app-view"></section>

                <!-- 8. แจ้งเตือนสินค้าใกล้หมด (Low Stock Alert) -->
                <section id="view-alerts" class="app-view"></section>

                <!-- 9. รายงานสินค้า (Reports) -->
                <section id="view-reports" class="app-view"></section>

                <!-- 10. จัดการผู้ใช้งาน (User Management - Admin) -->
                <section id="view-users" class="app-view"></section>
            </main>

            <!-- Bottom Floating Navigation Dock (ตามรูปต้นแบบ) -->
            <nav class="bottom-dock">
                <a href="#dashboard" class="dock-item active" data-target="dashboard">
                    <span class="dock-item-icon">🏠</span>
                    <span>หน้าหลัก</span>
                </a>
                <a href="#products" class="dock-item" data-target="products">
                    <span class="dock-item-icon">📦</span>
                    <span>สินค้า</span>
                </a>
                <a href="#reports" class="dock-item" data-target="reports">
                    <span class="dock-item-icon">📋</span>
                    <span>รายงาน</span>
                </a>
            </nav>

            <!-- Bottom Warehouse Illustration Vector Background (ตามดีไซน์ทุกหน้า) -->
            <div class="warehouse-bottom-bg">
                <svg viewBox="0 0 440 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;">
                    <path d="M-10 95 C 80 75, 140 120, 240 90 C 340 60, 390 100, 460 85 L 460 150 L -10 150 Z" fill="#0284c7" fill-opacity="0.25"/>
                    <path d="M-10 105 C 100 85, 180 125, 290 98 C 360 80, 410 115, 460 100 L 460 150 L -10 150 Z" fill="#0066cc" fill-opacity="0.85"/>
                    <path d="M-10 118 C 90 102, 200 130, 310 110 C 380 98, 420 120, 460 112 L 460 150 L -10 150 Z" fill="#004c99"/>
                    
                    <rect x="14" y="32" width="6" height="85" rx="3" fill="#0284c7"/>
                    <rect x="52" y="32" width="6" height="85" rx="3" fill="#0284c7"/>
                    <rect x="14" y="60" width="44" height="4" rx="2" fill="#0369a1"/>
                    <rect x="14" y="90" width="44" height="4" rx="2" fill="#0369a1"/>
                    <rect x="14" y="112" width="44" height="4" rx="2" fill="#0369a1"/>
                    
                    <rect x="22" y="42" width="14" height="18" rx="2" fill="#d97706"/>
                    <rect x="38" y="45" width="12" height="15" rx="2" fill="#b45309"/>
                    <rect x="22" y="72" width="15" height="18" rx="2" fill="#f59e0b"/>
                    <rect x="39" y="70" width="11" height="20" rx="2" fill="#d97706"/>

                    <g transform="translate(62, 70)">
                        <rect x="0" y="24" width="30" height="26" rx="3" fill="#f59e0b"/>
                        <path d="M0 24 L 15 14 L 45 14 L 30 24 Z" fill="#fbbf24"/>
                        <path d="M30 24 L 45 14 L 45 40 L 30 50 Z" fill="#d97706"/>
                        <rect x="12" y="24" width="6" height="26" fill="#b45309" fill-opacity="0.3"/>
                        <rect x="6" y="2" width="22" height="18" rx="2" fill="#fbbf24"/>
                        <rect x="14" y="2" width="6" height="18" fill="#d97706" fill-opacity="0.4"/>
                    </g>

                    <g transform="translate(98, 80)">
                        <rect x="0" y="16" width="28" height="24" rx="3" fill="#d97706"/>
                        <path d="M0 16 L 12 7 L 40 7 L 28 16 Z" fill="#f59e0b"/>
                        <path d="M28 16 L 40 7 L 40 31 L 28 40 Z" fill="#b45309"/>
                    </g>

                    <g transform="translate(345, 60)">
                        <rect x="8" y="8" width="46" height="58" rx="6" fill="#0284c7"/>
                        <rect x="22" y="3" width="18" height="10" rx="3" fill="#cbd5e1"/>
                        <circle cx="31" cy="7" r="2.5" fill="#64748b"/>
                        <rect x="13" y="14" width="36" height="47" rx="3" fill="#ffffff"/>
                        <path d="M17 25 L 21 29 L 27 22" stroke="#0066cc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <rect x="30" y="24" width="14" height="2.5" rx="1.2" fill="#93c5fd"/>
                        <path d="M17 37 L 21 41 L 27 34" stroke="#0066cc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <rect x="30" y="36" width="14" height="2.5" rx="1.2" fill="#93c5fd"/>
                        <path d="M17 49 L 21 53 L 27 46" stroke="#0066cc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <rect x="30" y="48" width="14" height="2.5" rx="1.2" fill="#93c5fd"/>
                    </g>

                    <g transform="translate(396, 92)">
                        <rect x="0" y="10" width="26" height="24" rx="3" fill="#f59e0b"/>
                        <path d="M0 10 L 10 3 L 36 3 L 26 10 Z" fill="#fbbf24"/>
                        <path d="M26 10 L 36 3 L 36 27 L 26 34 Z" fill="#d97706"/>
                    </g>

                    <circle cx="210" cy="55" r="2" fill="#38bdf8"/>
                    <circle cx="230" cy="40" r="1.5" fill="#38bdf8"/>
                    <circle cx="330" cy="50" r="2" fill="#38bdf8"/>
                </svg>
            </div>

            <!-- Off-canvas Side Drawer (เมนูเต็ม) -->
            <div id="drawer-backdrop" class="drawer-backdrop">
                <aside class="app-drawer">
                    <div class="drawer-header">
                        <div class="drawer-logo-row">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <span style="font-size: 1.5rem;">📦</span>
                                <div>
                                    <div class="drawer-title">ระบบจัดการสต็อก</div>
                                    <div style="font-size: 0.72rem; color: #dbeafe;">Inventory Management</div>
                                </div>
                            </div>
                            <button id="btn-close-drawer" class="header-icon-btn" style="background: rgba(255,255,255,0.2); color: white;" aria-label="ปิดเมนู">✕</button>
                        </div>
                        <div id="drawer-user-info" class="drawer-user-info">
                            <!-- JS updates user name & role -->
                        </div>
                    </div>

                    <ul class="drawer-menu">
                        <li class="drawer-menu-item">
                            <a href="#dashboard" class="drawer-link active">
                                <span class="drawer-link-icon">🏠</span>
                                <span>หน้าหลัก (Dashboard)</span>
                            </a>
                        </li>
                        <li class="drawer-menu-item">
                            <a href="#products" class="drawer-link">
                                <span class="drawer-link-icon">📦</span>
                                <span>รายการสินค้า</span>
                            </a>
                        </li>
                        <li class="drawer-menu-item">
                            <a href="#add-product" class="drawer-link">
                                <span class="drawer-link-icon">➕</span>
                                <span>เพิ่มสินค้า</span>
                            </a>
                        </li>
                        <li class="drawer-menu-item">
                            <a href="#stock-in" class="drawer-link">
                                <span class="drawer-link-icon">📥</span>
                                <span>รับสินค้าเข้า</span>
                            </a>
                        </li>
                        <li class="drawer-menu-item">
                            <a href="#stock-out" class="drawer-link">
                                <span class="drawer-link-icon">🛒</span>
                                <span>เบิกสินค้าออก</span>
                            </a>
                        </li>
                        <li class="drawer-menu-item">
                            <a href="#alerts" class="drawer-link">
                                <span class="drawer-link-icon">🔔</span>
                                <span>แจ้งเตือนสินค้าใกล้หมด</span>
                            </a>
                        </li>
                        <li class="drawer-menu-item">
                            <a href="#reports" class="drawer-link">
                                <span class="drawer-link-icon">📋</span>
                                <span>รายงานสินค้า</span>
                            </a>
                        </li>
                        <li class="drawer-menu-item">
                            <a href="#users" class="drawer-link">
                                <span class="drawer-link-icon">👥</span>
                                <span>จัดการผู้ใช้งาน (admin)</span>
                            </a>
                        </li>
                    </ul>

                    <div class="drawer-footer">
                        <button class="btn-pill btn-pill-light-blue" style="width: 100%; justify-content: center;" onclick="navigateTo('login')">
                            🔒 สลับบัญชี / ออกจากระบบ
                        </button>
                    </div>
                </aside>
            </div>

            <!-- Modals & Toasts -->
            <div id="modal-container"></div>
            <div id="toast-container" class="toast-container"></div>

        </div>
    </div>

    <!-- Scripts -->
    <script src="js/mockData.js"></script>
    <script src="js/validation.js"></script>
    <script src="js/app.js"></script>
</body>
</html>
