<?php
/**
 * ====================================================================
 * ระบบจัดการสต็อกสินค้า (Inventory Management System)
 * File: process_stock.php
 * วัตถุประสงค์: PHP Form Handler สำหรับรับและตรวจสอบข้อมูล "รับเข้า" และ "เบิกออก"
 * ====================================================================
 */

if (!headers_sent()) {
    header('Content-Type: text/html; charset=UTF-8');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.php');
    exit;
}

$action_type  = trim($_POST['action_type'] ?? 'in'); // 'in' หรือ 'out'
$product_name = trim($_POST['product_name'] ?? '');
$quantity     = trim($_POST['quantity'] ?? '');
$date         = trim($_POST['date'] ?? date('d/m/Y'));
$reason       = trim($_POST['reason'] ?? '');

$errors = [];

// 1. ตรวจสอบสินค้า
if ($product_name === '') {
    $errors[] = 'กรุณาเลือกรายการสินค้า';
}

// 2. ตรวจสอบจำนวน (ต้องเป็นตัวเลขจำนวนเต็มบวก > 0)
if ($quantity === '') {
    $errors[] = 'กรุณากรอกจำนวนสินค้า';
} elseif (!is_numeric($quantity) || (int)$quantity != $quantity) {
    $errors[] = 'จำนวนสินค้าต้องเป็นจำนวนเต็มเท่านั้น';
} elseif ((int)$quantity <= 0) {
    $errors[] = 'จำนวนสินค้าต้องมากกว่า 0';
}

// 3. ตรวจสอบประเภทรายการ
$is_stock_in = ($action_type === 'in');
$action_title = $is_stock_in ? 'รับสินค้าเข้าคลัง' : 'เบิกสินค้าออกจากคลัง';
$action_badge = $is_stock_in ? '📥 รับเข้า' : '📤 เบิกออก';
$action_color = $is_stock_in ? '#22c55e' : '#ef4444';

$is_success = empty($errors);
$timestamp = date('d/m/Y H:i:s');
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>ผลการประมวลผลสต็อก (PHP Form Handler)</title>
    
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/components.css">
    <link rel="stylesheet" href="css/responsive.css">
</head>
<body>

    <div class="app-container">
        <div class="app-shell">
            <div class="phone-notch"></div>

            <div class="prototype-notice-banner" style="background: #eff6ff; border-color: #bfdbfe; color: #1e40af;">
                <span>🐘 <strong>PHP Server:</strong> ประมวลผลธุรกรรมสต็อกสินค้า</span>
            </div>

            <header class="app-header">
                <div class="header-left">
                    <a href="index.php" class="header-icon-btn"><span>←</span></a>
                </div>
                <div class="header-title-wrapper">
                    <div class="header-title">
                        <span><?php echo $is_stock_in ? '📥' : '🛒'; ?></span>
                        <span><?php echo htmlspecialchars($action_title, ENT_QUOTES, 'UTF-8'); ?></span>
                    </div>
                </div>
                <div class="header-right">
                    <span class="header-icon-btn">🐘</span>
                </div>
            </header>

            <main class="app-main" style="padding-bottom: 90px;">
                <?php if ($is_success): ?>
                    <div style="text-align: center; margin-bottom: 14px;">
                        <div style="font-size: 3rem; margin-bottom: 4px;"><?php echo $is_stock_in ? '📥' : '📤'; ?></div>
                        <h2 style="font-size: 1.15rem; font-weight: 800; color: var(--text-navy);">
                            บันทึกข้อมูลธุรกรรมสำเร็จ (จำลอง)
                        </h2>
                        <div class="screen-subtitle">
                            ผ่านการตรวจสอบความถูกต้องฝั่ง Server เรียบร้อย
                        </div>
                    </div>

                    <div class="form-card">
                        <div class="section-badge-title" style="margin-bottom: 12px;">ใบสรุปรายการ (Transaction Summary)</div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">ประเภทรายการ</label>
                            <div class="input-pill input-pill-static" style="color: <?php echo $action_color; ?>; font-weight: 800;">
                                <?php echo htmlspecialchars($action_badge, ENT_QUOTES, 'UTF-8'); ?>
                            </div>
                        </div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">รายการสินค้า</label>
                            <div class="input-pill input-pill-static">
                                <?php echo htmlspecialchars($product_name, ENT_QUOTES, 'UTF-8'); ?>
                            </div>
                        </div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">จำนวนรายการ</label>
                            <div class="input-pill input-pill-static" style="color: <?php echo $action_color; ?>; font-weight: 800;">
                                <?php echo ($is_stock_in ? '+' : '-') . htmlspecialchars(number_format((int)$quantity), ENT_QUOTES, 'UTF-8'); ?> ชิ้น
                            </div>
                        </div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">วันที่ทำรายการ</label>
                            <div class="input-pill input-pill-static">
                                <?php echo htmlspecialchars($date, ENT_QUOTES, 'UTF-8'); ?>
                            </div>
                        </div>

                        <div class="form-group-pill">
                            <label class="form-label-pill">เหตุผล / หมายเหตุ</label>
                            <div class="input-pill input-pill-static">
                                <?php echo !empty($reason) ? htmlspecialchars($reason, ENT_QUOTES, 'UTF-8') : '-'; ?>
                            </div>
                        </div>

                        <div class="form-group-pill" style="margin-bottom: 16px;">
                            <label class="form-label-pill">เวลาประมวลผลฝั่ง Server</label>
                            <div class="input-pill input-pill-static" style="font-size: 0.8rem; color: #64748b;">
                                🕒 <?php echo htmlspecialchars($timestamp, ENT_QUOTES, 'UTF-8'); ?>
                            </div>
                        </div>

                        <div style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 14px; padding: 10px 12px; margin-bottom: 16px; font-size: 0.74rem; color: #92400e; line-height: 1.45;">
                            ⚠️ <strong>หมายเหตุ:</strong> ข้อมูลนี้ถูกประมวลผลโดย PHP ในระดับหน่วยความจำเซิร์ฟเวอร์ <u>ยังไม่มีการบันทึกจริงลงฐานข้อมูล MySQL</u>
                        </div>

                        <div style="display: flex; gap: 8px;">
                            <a href="index.php" class="btn-pill btn-pill-blue" style="flex: 1;">
                                🏠 กลับหน้าหลัก
                            </a>
                            <a href="index.php#products" class="btn-pill btn-pill-light-blue" style="flex: 1;">
                                📦 หน้ารายการสินค้า
                            </a>
                        </div>
                    </div>
                <?php else: ?>
                    <div style="text-align: center; margin-bottom: 14px;">
                        <div style="font-size: 3rem; margin-bottom: 4px;">❌</div>
                        <h2 style="font-size: 1.15rem; font-weight: 800; color: var(--status-red);">
                            ข้อมูลไม่ถูกต้อง
                        </h2>
                    </div>

                    <div class="form-card" style="border-left: 4px solid var(--status-red);">
                        <ul style="padding-left: 20px; margin-bottom: 18px; color: #b91c1c; font-size: 0.84rem; line-height: 1.6;">
                            <?php foreach ($errors as $error): ?>
                                <li><?php echo htmlspecialchars($error, ENT_QUOTES, 'UTF-8'); ?></li>
                            <?php endforeach; ?>
                        </ul>

                        <button onclick="history.back()" class="btn-pill btn-pill-blue" style="width: 100%;">
                            ← กลับไปแก้ไขข้อมูล
                        </button>
                    </div>
                <?php endif; ?>
            </main>

            <nav class="bottom-dock">
                <a href="index.php#dashboard" class="dock-item active"><span class="dock-item-icon">🏠</span><span>หน้าหลัก</span></a>
                <a href="index.php#products" class="dock-item"><span class="dock-item-icon">📦</span><span>สินค้า</span></a>
                <a href="index.php#reports" class="dock-item"><span class="dock-item-icon">📋</span><span>รายงาน</span></a>
            </nav>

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
