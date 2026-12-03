# Report-1: การเพิ่มช่องค้นหาสินค้าจากข้อมูล PHP Array (ไม่ใช้ฐานข้อมูล)

**ผู้พัฒนา / เจ้าของโครงงาน:** กนกวรรณ  
**ระบบ:** ระบบจัดการสต็อกสินค้า (Inventory Management System)  
**สภาพแวดล้อม:** PHP (Vanilla PHP), HTML, CSS, Vanilla JavaScript บน XAMPP (ไม่ใช้ Framework และไม่ใช้ฐานข้อมูล)

---

## 1. ผลการตรวจสอบโค้ดเดิมก่อนแก้ไข

จากการตรวจสอบไฟล์ทั้งหมดในโปรเจกต์ก่อนแก้ไข พบรายละเอียดดังนี้:
- **ฝั่ง PHP (`index.php`, `process_add_product.php`, `process_stock.php`):**
  - `process_add_product.php` และ `process_stock.php` ใช้รับค่า `POST` เพื่อตรวจสอบความถูกต้องฝั่ง Server เท่านั้น
  - `index.php` เดิมยังไม่มีชุดข้อมูลสินค้าในรูปแบบ **PHP Array** และยังไม่มีระบบรับคำค้นหา (`$_GET`) เพื่อกรองรายการสินค้าด้วย PHP
- **ฝั่ง Frontend (`js/app.js`, `js/mockData.js`, `css/`):**
  - หน้าจอแสดงผลแบบ Mobile-first UI (`.app-container`, `.app-shell`, `.product-card-sky`, `.input-pill`, `.btn-pill`)
  - หน้า `รายการสินค้า` (`#view-products`) เดิมถูกสร้างโดยฟังก์ชัน `renderProductList()` ใน `js/app.js` โดยอ่านจาก `mockData.js` ฝั่งเบราว์เซอร์เท่านั้น

**แนวทางที่เลือกดำเนินการ:**
เพิ่มข้อมูลสินค้าในตัวแปร **PHP Array (`$php_products`)** ใน `index.php` และสร้างฟังก์ชันค้นหาชื่อสินค้าแบบไม่ต้องพิมพ์ครบทั้งคำ (`matchProductName()` โดยใช้ `mb_stripos` รองรับภาษาไทย UTF-8 และไม่แยกตัวพิมพ์เล็ก-ใหญ่) พร้อมส่งฟอร์มแบบ `GET` และแสดงผลลัพธ์ด้วยการ์ด `.product-card-sky` ตาม Mobile-first UI เดิมทั้งหมด

---

## 2. รายชื่อไฟล์ที่เปลี่ยนแปลง

| ลำดับ | ชื่อไฟล์ | สถานะ | รายละเอียดการเปลี่ยนแปลง |
| :---: | :--- | :---: | :--- |
| 1 | `index.php` | แก้ไข | เพิ่ม `$php_products` (PHP Array), ฟังก์ชัน `matchProductName()`, รับค่า `$_GET['q']`, กรองรายการด้วย `array_filter()` และ Render หน้า `#view-products` ด้วย PHP พร้อมป้องกัน XSS ด้วย `htmlspecialchars()` |
| 2 | `js/app.js` | แก้ไข | ปรับ `initApp()` ให้เปิดหน้า `products` อัตโนมัติเมื่อมี query `?q=` และปรับ `renderProductList()` ให้คง HTML ที่ PHP Render ไว้เมื่อมี `data-php-rendered="true"` (ไม่กระทบ `index.html`) |

> **หมายเหตุ:** ไม่มีการแก้ไขไฟล์ที่ไม่เกี่ยวข้อง (`index.html`, `process_add_product.php`, `process_stock.php`, `css/*`, `js/mockData.js`, `js/validation.js`, `docs/*`) และไม่มีการลบไฟล์ใดๆ ในโปรเจกต์

---

## 3. โค้ดที่แก้ไข

### 3.1 ไฟล์ `index.php`

#### ส่วนที่ 1: ข้อมูล PHP Array และฟังก์ชันค้นหาแบบไม่ต้องพิมพ์ครบทั้งคำ (บรรทัดที่ 1–130)

```php
<?php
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
```

#### ส่วนที่ 2: ช่องค้นหาและการ์ดแสดงผลใน `<section id="view-products">` (บรรทัดที่ 193–288)

```php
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
```

### 3.2 ไฟล์ `js/app.js`

#### ในฟังก์ชัน `initApp()` (บรรทัดที่ 35–38)

```javascript
    const urlParams = new URLSearchParams(window.location.search);
    const hasPhpSearchQuery = urlParams.has('q');
    const initialHash = window.location.hash.replace('#', '') || (hasPhpSearchQuery ? 'products' : 'dashboard');
    navigateTo(initialHash);
```

#### ในฟังก์ชัน `renderProductList()` (บรรทัดที่ 421–428)

```javascript
function renderProductList() {
    const container = document.getElementById('view-products');
    if (!container) return;

    // หากทำงานผ่าน index.php ให้คงผลลัพธ์ที่ประมวลผลจาก PHP Array ไว้
    if (container.dataset.phpRendered === 'true') {
        return;
    }
```

---

## 4. ขั้นตอนทดสอบบน XAMPP (4 กรณีทดสอบ)

### การเตรียมสภาพแวดล้อมบน XAMPP
1. คัดลอกโฟลเดอร์โปรเจกต์ `kanokwan.MobileApp` ไปวางไว้ที่ `C:\xampp\htdocs\kanokwan.MobileApp`
2. เปิดโปรแกรม **XAMPP Control Panel** แล้วกด **Start** ที่บริการ **Apache** (ไม่ต้องเปิด MySQL)
3. เปิดเบราว์เซอร์ไปที่ URL: `http://localhost/kanokwan.MobileApp/index.php`
4. กดเมนู **📦 สินค้า** ที่แถบเมนูด้านล่าง (หรือกดการ์ด **จัดการสินค้า** บนหน้าหลัก) เพื่อเข้าสู่หน้ารายการสินค้า (`#products`)

---

### กรณีทดสอบที่ 1: ค้นหาคำภาษาไทยแบบพิมพ์บางส่วน (Partial Match)
- **วิธีการทดสอบ:**
  1. พิมพ์คำว่า `กระดาษ` ในช่องค้นหา (ชื่อเต็มคือ `กระดาษ A4 80 แกรม Double A`)
  2. กดปุ่ม **🔍 ค้นหา**
- **ผลลัพธ์ที่คาดหวัง:**
  - URL เปลี่ยนเป็น `http://localhost/kanokwan.MobileApp/index.php?q=กระดาษ#products`
  - แถบสรุปแสดง `📦 พบ 1 / 8 รายการ`
  - แสดงเฉพาะการ์ดสินค้า `กระดาษ A4 80 แกรม Double A` (`P001`) และแสดงปุ่ม `ล้าง`

### กรณีทดสอบที่ 2: ค้นหาคำภาษาอังกฤษแบบไม่สนใจตัวพิมพ์เล็ก-ใหญ่ (Case-Insensitive Partial Match)
- **วิธีการทดสอบ:**
  1. พิมพ์คำว่า `mouse` (ตัวพิมพ์เล็กทั้งหมด) ในช่องค้นหา (ชื่อจริงคือ `เมาส์ไร้สาย Wireless Mouse Logitech M170`)
  2. กดปุ่ม **🔍 ค้นหา**
- **ผลลัพธ์ที่คาดหวัง:**
  - แถบสรุปแสดง `📦 พบ 1 / 8 รายการ`
  - ระบบค้นพบสินค้า `เมาส์ไร้สาย Wireless Mouse Logitech M170` (`P003`) แม้พิมพ์ด้วยตัวพิมพ์เล็กและเป็นเพียงส่วนหนึ่งของชื่อ

### กรณีทดสอบที่ 3: ค้นหาคำกลาง/คำย่อยที่ตรงหลายรายการ และทดสอบปุ่มล้างค่า
- **วิธีการทดสอบ:**
  1. พิมพ์คำว่า `กล่อง` ในช่องค้นหา แล้วกด **🔍 ค้นหา**
  2. ตรวจสอบรายการผลลัพธ์ จากนั้นกดปุ่ม **ล้าง**
- **ผลลัพธ์ที่คาดหวัง:**
  - ขั้นตอนที่ 1: แถบสรุปแสดง `📦 พบ 3 / 8 รายการ` ได้แก่ `ปากกาลูกลื่น 0.5mm น้ำเงิน (กล่อง 12 ด้าม)` (`P002`), `กล่องพัสดุ เบอร์ 00 (แพ็ค 20 ใบ)` (`P007`) และ `เทปใสปิดกล่อง 2 นิ้ว x 100 หลา (แพ็ค 6 ม้วน)` (`P008`)
  - ขั้นตอนที่ 2: เมื่อกด **ล้าง** URL กลับไปที่ `index.php#products` และแสดงสินค้าครบทั้ง `8 / 8 รายการ`

### กรณีทดสอบที่ 4: ค้นหาคำที่ไม่พบในระบบ
- **วิธีการทดสอบ:**
  1. พิมพ์คำว่า `ไม่มีสินค้านี้` ในช่องค้นหา
  2. กดปุ่ม **🔍 ค้นหา**
- **ผลลัพธ์ที่คาดหวัง:**
  - แถบสรุปแสดง `📦 พบ 0 / 8 รายการ`
  - แสดงกล่องข้อความ `🔍 ไม่พบสินค้าที่ค้นหา` พร้อมข้อความ `ไม่พบรายการที่มีคำว่า "ไม่มีสินค้านี้" ในชื่อสินค้า` และปุ่ม **แสดงสินค้าทั้งหมด**

---

## 5. ผลการตรวจสอบด้วย PHP CLI (ก่อนส่งงาน)

ทดสอบผ่าน `C:\xampp\php\php.exe` เรียบร้อยแล้ว:
- ตรวจสอบ Syntax (`php -l`): ไม่พบข้อผิดพลาดใน `index.php`, `process_add_product.php`, `process_stock.php`
- ทดสอบรัน `index.php` ผ่าน PHP CLI ด้วยค่า `$_GET['q']`:
  - `q = null` → `พบ 8 / 8 รายการ`
  - `q = 'กระดาษ'` → `พบ 1 / 8 รายการ` (`กระดาษ A4 80 แกรม Double A`)
  - `q = 'mouse'` → `พบ 1 / 8 รายการ` (`เมาส์ไร้สาย Wireless Mouse Logitech M170`)
  - `q = 'กล่อง'` → `พบ 3 / 8 รายการ` (`P002`, `P007`, `P008`)
  - `q = 'ไม่มีสินค้านี้'` → `พบ 0 / 8 รายการ`
