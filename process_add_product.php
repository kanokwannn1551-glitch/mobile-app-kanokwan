<?php
/**
 * ====================================================================
 * ระบบจัดการสต็อกสินค้า (Inventory Management System)
 * File: process_add_product.php
 * วัตถุประสงค์: PHP Form Handler สำหรับรับและตรวจสอบข้อมูลจากแบบฟอร์ม "เพิ่มสินค้า"
 * 
 * ข้อกำหนดสำคัญ:
 * 1. ใช้ Vanilla PHP ล้วน (ไม่ใช้ Framework)
 * 2. ยังไม่ใช้ MySQL หรือ Database
 * 3. ตรวจสอบข้อมูลฝั่ง Server (Server-Side Validation)
 * 4. ห้ามอ้างว่าบันทึกสำเร็จจริงลงฐานข้อมูล
 * 5. ป้องกัน XSS ด้วย htmlspecialchars($var, ENT_QUOTES, 'UTF-8')
 * ====================================================================
 */

// 1. ตั้งค่า Header เป็นภาษาไทยและ UTF-8 (หากยังไม่ได้ส่ง Header)
if (!headers_sent()) {
    header('Content-Type: text/html; charset=UTF-8');
}

// 2. ตรวจสอบว่าคำขอถูกส่งมาด้วยวิธี HTTP POST หรือไม่
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    // หากไม่ได้เข้ามาผ่านการส่ง Form POST ให้เปลี่ยนเส้นทางกลับหน้าหลัก
    header('Location: index.php');
    exit;
}

// 3. รับข้อมูลจาก Superglobal Array $_POST และตัดช่องว่างส่วนเกินด้วย trim()
$product_code = trim($_POST['product_code'] ?? '');
$product_name = trim($_POST['product_name'] ?? '');
$category     = trim($_POST['category'] ?? '');
$price        = trim($_POST['price'] ?? '');
$stock        = trim($_POST['stock'] ?? '');
$status       = trim($_POST['status'] ?? 'active');

// 4. ตรวจสอบความถูกต้องของข้อมูลฝั่ง Server (Server-Side Validation)
$errors = [];

// 4.1 ตรวจสอบรหัสสินค้า
if ($product_code === '') {
    $errors[] = 'กรุณากรอกรหัสสินค้า';
} elseif (mb_strlen($product_code, 'UTF-8') < 2) {
    $errors[] = 'รหัสสินค้าต้องมีความยาวอย่างน้อย 2 ตัวอักษร';
} elseif (!preg_match('/^[a-zA-Z0-9_\-]+$/', $product_code)) {
    $errors[] = 'รหัสสินค้าต้องประกอบด้วยตัวอักษรภาษาอังกฤษ ตัวเลข ขีด (-) หรือขีดล่าง (_) เท่านั้น';
}

// 4.2 ตรวจสอบชื่อสินค้า
if ($product_name === '') {
    $errors[] = 'กรุณากรอกชื่อสินค้า';
} elseif (mb_strlen($product_name, 'UTF-8') < 2) {
    $errors[] = 'ชื่อสินค้าต้องมีความยาวอย่างน้อย 2 ตัวอักษร';
}

// 4.3 ตรวจสอบประเภทสินค้า
if ($category === '') {
    $errors[] = 'กรุณาเลือกประเภทสินค้า';
}

// 4.4 ตรวจสอบราคาสินค้า (ต้องเป็นตัวเลข และห้ามติดลบ)
if ($price === '') {
    $errors[] = 'กรุณากรอกราคาสินค้า';
} elseif (!is_numeric($price)) {
    $errors[] = 'ราคาสินค้าต้องเป็นตัวเลขเท่านั้น';
} elseif ((float)$price < 0) {
    $errors[] = 'ราคาสินค้าต้องไม่เป็นค่าติดลบ';
}

// 4.5 ตรวจสอบจำนวนสินค้า (ต้องเป็นจำนวนเต็ม และห้ามติดลบ)
if ($stock === '') {
    $errors[] = 'กรุณากรอกจำนวนสินค้า';
} elseif (!is_numeric($stock) || (int)$stock != $stock) {
    $errors[] = 'จำนวนสินค้าต้องเป็นจำนวนเต็มเท่านั้น';
} elseif ((int)$stock < 0) {
    $errors[] = 'จำนวนสินค้าต้องไม่เป็นค่าติดลบ';
}

// 4.6 แปลงค่าสถานะเป็นข้อความที่เข้าใจง่าย
$status_map = [
    'active' => '🟢 ปกติ (พร้อมจำหน่าย)',
    'out'    => '🔴 สินค้าหมด'
];
$status_label = $status_map[$status] ?? '🟢 ปกติ (พร้อมจำหน่าย)';

$is_success = empty($errors);
$timestamp = date('d/m/Y H:i:s');
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>ผลการประมวลผลฟอร์ม (PHP Form Handler)</title>
    
    <!-- ใช้ CSS เดิมของระบบ เพื่อรักษาธีม Sky Blue พาสเทล -->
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

            <!-- แถบแจ้งเตือนสถานะฝั่ง Server ตามข้อกำหนดห้ามอ้างว่าบันทึกจริง -->
            <div class="prototype-notice-banner" style="background: #eff6ff; border-color: #bfdbfe; color: #1e40af;">
                <span>🐘 <strong>PHP Server:</strong> ประมวลผลและตรวจสอบข้อมูลฝั่ง Server เรียบร้อย</span>
            </div>

            <!-- Top Header Bar -->
            <header class="app-header">
                <div class="header-left">
                    <a href="index.php#products" class="header-icon-btn" aria-label="ย้อนกลับ">
                        <span>←</span>
                    </a>
                </div>

                <div class="header-title-wrapper">
                    <div class="header-title">
                        <span>📋</span>
                        <span>ผลการส่งข้อมูล (PHP)</span>
                    </div>
                </div>

                <div class="header-right">
                    <span class="header-icon-btn" title="PHP 8 Active">🐘</span>
                </div>
            </header>

            <!-- Main Content Area -->
            <main class="app-main" style="padding-bottom: 90px;">

                <?php if ($is_success): ?>
                    <!-- กรณีที่ 1: ตรวจสอบผ่านสำเร็จ (Validation Passed) -->
                    <div style="text-align: center; margin-bottom: 14px;">
                        <div style="font-size: 3rem; margin-bottom: 4px;">✅</div>
                        <h2 style="font-size: 1.15rem; font-weight: 800; color: var(--text-navy);">
                            เซิร์ฟเวอร์ PHP ได้รับข้อมูลเรียบร้อย!
                        </h2>
                        <div class="screen-subtitle" style="margin-bottom: 6px;">
                            ผ่านการตรวจสอบความถูกต้องฝั่ง Server (Server-Side Validation Passed)
                        </div>
                    </div>

                    <!-- กล่องแสดงข้อมูลที่ผู้ใช้ส่งมา (ปลอดภัยด้วย htmlspecialchars) -->
                    <div class="form-card">
                        <div class="section-badge-title" style="margin-bottom: 12px;">รายละเอียดข้อมูลที่ได้รับ ($_POST)</div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">รหัสสินค้า</label>
                            <div class="input-pill input-pill-static">
                                <?php echo htmlspecialchars($product_code, ENT_QUOTES, 'UTF-8'); ?>
                            </div>
                        </div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">ชื่อสินค้า</label>
                            <div class="input-pill input-pill-static">
                                <?php echo htmlspecialchars($product_name, ENT_QUOTES, 'UTF-8'); ?>
                            </div>
                        </div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">ประเภทสินค้า</label>
                            <div class="input-pill input-pill-static">
                                <?php echo htmlspecialchars($category, ENT_QUOTES, 'UTF-8'); ?>
                            </div>
                        </div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">ราคาต่อหน่วย</label>
                            <div class="input-pill input-pill-static">
                                ฿<?php echo htmlspecialchars(number_format((float)$price, 2), ENT_QUOTES, 'UTF-8'); ?> บาท
                            </div>
                        </div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">จำนวนสินค้าในสต็อก</label>
                            <div class="input-pill input-pill-static">
                                <?php echo htmlspecialchars(number_format((int)$stock), ENT_QUOTES, 'UTF-8'); ?> ชิ้น
                            </div>
                        </div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">มูลค่ารวมในสต็อก</label>
                            <div class="input-pill input-pill-static" style="color: var(--primary-blue); font-weight: 800;">
                                ฿<?php echo htmlspecialchars(number_format((float)$price * (int)$stock, 2), ENT_QUOTES, 'UTF-8'); ?> บาท
                            </div>
                        </div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">สถานะสินค้า</label>
                            <div class="input-pill input-pill-static">
                                <?php echo htmlspecialchars($status_label, ENT_QUOTES, 'UTF-8'); ?>
                            </div>
                        </div>

                        <div class="form-group-pill" style="margin-bottom: 16px;">
                            <label class="form-label-pill">เวลาที่เซิร์ฟเวอร์ประมวลผล</label>
                            <div class="input-pill input-pill-static" style="font-size: 0.8rem; color: #64748b;">
                                🕒 <?php echo htmlspecialchars($timestamp, ENT_QUOTES, 'UTF-8'); ?>
                            </div>
                        </div>

                        <!-- คำเตือนตามข้อกำหนด: ห้ามอ้างว่าบันทึกสำเร็จจริง -->
                        <div style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 14px; padding: 10px 12px; margin-bottom: 16px; font-size: 0.74rem; color: #92400e; line-height: 1.45;">
                            ⚠️ <strong>หมายเหตุ:</strong> ระบบนี้เป็นขั้นตอนทดสอบการรับค่าด้วย PHP ฝั่ง Server เท่านั้น <u>ยังไม่มีการเชื่อมต่อกับฐานข้อมูล MySQL</u> ข้อมูลจึงยังไม่ได้ถูกบันทึกจริงลง Database
                        </div>

                        <!-- ปุ่มนำทางกลับ -->
                        <div style="display: flex; gap: 8px;">
                            <a href="index.php#products" class="btn-pill btn-pill-blue" style="flex: 1.2;">
                                📦 หน้ารายการสินค้า
                            </a>
                            <a href="index.php#add-product" class="btn-pill btn-pill-light-blue" style="flex: 1;">
                                ➕ เพิ่มอีกรายการ
                            </a>
                        </div>
                    </div>

                <?php else: ?>
                    <!-- กรณีที่ 2: ตรวจสอบไม่ผ่าน (Validation Failed) -->
                    <div style="text-align: center; margin-bottom: 14px;">
                        <div style="font-size: 3rem; margin-bottom: 4px;">❌</div>
                        <h2 style="font-size: 1.15rem; font-weight: 800; color: var(--status-red);">
                            การตรวจสอบข้อมูลไม่ผ่าน!
                        </h2>
                        <div class="screen-subtitle">
                            พบข้อผิดพลาดฝั่ง Server ทั้งหมด <?php echo count($errors); ?> ข้อ
                        </div>
                    </div>

                    <div class="form-card" style="border-left: 4px solid var(--status-red);">
                        <div class="section-badge-title" style="background: #fee2e2; color: #991b1b; margin-bottom: 12px;">
                            รายการข้อผิดพลาด (Validation Errors)
                        </div>

                        <ul style="padding-left: 20px; margin-bottom: 18px; color: #b91c1c; font-size: 0.84rem; line-height: 1.6;">
                            <?php foreach ($errors as $error): ?>
                                <li><?php echo htmlspecialchars($error, ENT_QUOTES, 'UTF-8'); ?></li>
                            <?php endforeach; ?>
                        </ul>

                        <div style="display: flex; gap: 8px;">
                            <button onclick="history.back()" class="btn-pill btn-pill-blue" style="flex: 1;">
                                ← กลับไปแก้ไขข้อมูล
                            </button>
                        </div>
                    </div>
                <?php endif; ?>

            </main>

            <!-- Bottom Floating Navigation Dock -->
            <nav class="bottom-dock">
                <a href="index.php#dashboard" class="dock-item">
                    <span class="dock-item-icon">🏠</span>
                    <span>หน้าหลัก</span>
                </a>
                <a href="index.php#products" class="dock-item active">
                    <span class="dock-item-icon">📦</span>
                    <span>สินค้า</span>
                </a>
                <a href="index.php#reports" class="dock-item">
                    <span class="dock-item-icon">📋</span>
                    <span>รายงาน</span>
                </a>
            </nav>

            <!-- Bottom Warehouse Illustration Vector Background -->
            <div class="warehouse-bottom-bg">
                <svg viewBox="0 0 440 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;">
                    <path d="M-10 95 C 80 75, 140 120, 240 90 C 340 60, 390 100, 460 85 L 460 150 L -10 150 Z" fill="#0284c7" fill-opacity="0.25"/>
                    <path d="M-10 105 C 100 85, 180 125, 290 98 C 360 80, 410 115, 460 100 L 460 150 L -10 150 Z" fill="#0066cc" fill-opacity="0.85"/>
                    <path d="M-10 118 C 90 102, 200 130, 310 110 C 380 98, 420 120, 460 112 L 460 150 L -10 150 Z" fill="#004c99"/>
                </svg>
            </div>

        </div>
    </div>

</body>
</html>
