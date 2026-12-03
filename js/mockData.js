/**
 * ====================================================================
 * ระบบจัดการสต็อกสินค้า (Inventory Management System)
 * File: js/mockData.js
 * วัตถุประสงค์: ข้อมูลจำลองสำหรับทดสอบ Frontend Prototype ฝั่งไคลเอนต์
 * 
 * ข้อกำหนดสำคัญ:
 * - ข้อมูลนี้เป็น Mock Data ชั่วคราวในหน่วยความจำของเบราว์เซอร์
 * - ไม่มีการเชื่อมต่อกับ Backend หรือบันทึกจริงลงฐานข้อมูล
 * ====================================================================
 */

const MOCK_CONFIG = {
    isMock: true,
    noticeText: '🟡 ข้อมูลจำลอง (Mock Data) ฝั่งไคลเอนต์เท่านั้น - ยังไม่มีการเชื่อมต่อ Backend หรือฐานข้อมูลจริง'
};

// ข้อมูลหมวดหมู่สินค้าจำลอง
const DEFAULT_CATEGORIES = [
    'เครื่องเขียนและอุปกรณ์สำนักงาน',
    'อุปกรณ์คอมพิวเตอร์และไอที',
    'เครื่องใช้ไฟฟ้าและอิเล็กทรอนิกส์',
    'วัสดุสิ้นเปลืองและบรรจุภัณฑ์',
    'อุปกรณ์เครื่องมือช่าง'
];

// ข้อมูลสินค้าจำลองเริ่มต้น
const DEFAULT_PRODUCTS = [
    {
        id: 1,
        code: 'P001',
        name: 'กระดาษ A4 80 แกรม Double A',
        category: 'เครื่องเขียนและอุปกรณ์สำนักงาน',
        price: 135,
        stock: 25,
        minStock: 10,
        location: 'ชั้นวาง A-01',
        description: 'กระดาษถ่ายเอกสารคุณภาพสูง ขนาด A4 หนา 80 แกรม 500 แผ่น/รีม'
    },
    {
        id: 2,
        code: 'P002',
        name: 'ปากกาลูกลื่น 0.5mm น้ำเงิน (กล่อง 12 ด้าม)',
        category: 'เครื่องเขียนและอุปกรณ์สำนักงาน',
        price: 95,
        stock: 4, // ใกล้หมด (< 5)
        minStock: 10,
        location: 'ชั้นวาง A-03',
        description: 'ปากกาลูกลื่นเขียนลื่น หมึกสีน้ำเงิน บรรจุ 12 ด้ามต่อกล่อง'
    },
    {
        id: 3,
        code: 'P003',
        name: 'เมาส์ไร้สาย Wireless Mouse Logitech M170',
        category: 'อุปกรณ์คอมพิวเตอร์และไอที',
        price: 320,
        stock: 12,
        minStock: 5,
        location: 'ชั้นวาง B-02',
        description: 'เมาส์ไร้สายเชื่อมต่อ 2.4GHz ระยะ 10 เมตร แบตเตอรี่ AA 1 ก้อน'
    },
    {
        id: 4,
        code: 'P004',
        name: 'คีย์บอร์ด USB Full-size HP KM100',
        category: 'อุปกรณ์คอมพิวเตอร์และไอที',
        price: 290,
        stock: 2, // ใกล้หมด (< 5)
        minStock: 5,
        location: 'ชั้นวาง B-02',
        description: 'คีย์บอร์ดมาตรฐานกันน้ำ ปุ่มสัมผัสนุ่ม สกรีนอักษรไทย-อังกฤษ'
    },
    {
        id: 5,
        code: 'P005',
        name: 'สายแลน CAT6 UTP Patch Cord 3 เมตร',
        category: 'อุปกรณ์คอมพิวเตอร์และไอที',
        price: 85,
        stock: 40,
        minStock: 15,
        location: 'ชั้นวาง B-04',
        description: 'สายแลนสำเร็จรูป RJ45 มาตรฐาน CAT6 ความเร็วสูงสุด 1Gbps'
    },
    {
        id: 6,
        code: 'P006',
        name: 'ปลั๊กไฟ 4 ช่อง 4 สวิตช์ 3 เมตร มอก.',
        category: 'เครื่องใช้ไฟฟ้าและอิเล็กทรอนิกส์',
        price: 250,
        stock: 3, // ใกล้หมด (< 5)
        minStock: 6,
        location: 'ชั้นวาง C-01',
        description: 'รางปลั๊กไฟป้องกันไฟกระชาก สายไฟมาตรฐาน มอก. ความยาว 3 เมตร'
    },
    {
        id: 7,
        code: 'P007',
        name: 'กล่องพัสดุ เบอร์ 00 (แพ็ค 20 ใบ)',
        category: 'วัสดุสิ้นเปลืองและบรรจุภัณฑ์',
        price: 70,
        stock: 150,
        minStock: 30,
        location: 'คลังสินค้า โซน D-01',
        description: 'กล่องลูกฟูก 3 ชั้น ขนาด 9.5 x 14 x 6 ซม.'
    },
    {
        id: 8,
        code: 'P008',
        name: 'เทปใสปิดกล่อง 2 นิ้ว x 100 หลา (แพ็ค 6 ม้วน)',
        category: 'วัสดุสิ้นเปลืองและบรรจุภัณฑ์',
        price: 160,
        stock: 0, // หมดสต็อก
        minStock: 8,
        location: 'คลังสินค้า โซน D-02',
        description: 'เทปโอพีพีเหนียวพิเศษ ทนความชื้น กาวอะคริลิค'
    }
];

// ข้อมูลผู้ใช้งานจำลอง (3 บทบาทตาม Requirements.md & Design.md)
const DEFAULT_USERS = [
    {
        id: 1,
        username: 'admin',
        password: 'password123',
        fullName: 'สมศักดิ์ ผู้ดูแลระบบ',
        role: 'admin',
        roleLabel: 'ผู้ดูแลระบบ (Admin)',
        permissions: ['read', 'write', 'delete', 'manage_users', 'reports'],
        status: 'active'
    },
    {
        id: 2,
        username: 'staff',
        password: 'password123',
        fullName: 'กานดา พนักงานคลัง',
        role: 'staff',
        roleLabel: 'พนักงานคลังสินค้า',
        permissions: ['read', 'stock_in', 'stock_out'],
        status: 'active'
    },
    {
        id: 3,
        username: 'manager',
        password: 'password123',
        fullName: 'วิชัย ผู้จัดการร้าน',
        role: 'manager',
        roleLabel: 'เจ้าของร้านหรือผู้จัดการ',
        permissions: ['read', 'reports', 'alerts'],
        status: 'active'
    }
];

// ข้อมูลประวัติการเคลื่อนไหวจำลอง
const DEFAULT_TRANSACTIONS = [
    {
        id: 'TXN-1001',
        date: '2026-11-15',
        type: 'IN', // IN = รับเข้า, OUT = เบิกออก
        productCode: 'P001',
        productName: 'กระดาษ A4 80 แกรม Double A',
        quantity: 20,
        operator: 'กานดา พนักงานคลัง',
        note: 'สั่งซื้อล็อตปกติ PO-2026-1101'
    },
    {
        id: 'TXN-1002',
        date: '2026-11-16',
        type: 'OUT',
        productCode: 'P002',
        productName: 'ปากกาลูกลื่น 0.5mm น้ำเงิน (กล่อง 12 ด้าม)',
        quantity: 5,
        operator: 'กานดา พนักงานคลัง',
        note: 'เบิกใช้สำหรับแผนกบัญชีและการเงิน'
    },
    {
        id: 'TXN-1003',
        date: '2026-11-16',
        type: 'OUT',
        productCode: 'P004',
        productName: 'คีย์บอร์ด USB Full-size HP KM100',
        quantity: 3,
        operator: 'กานดา พนักงานคลัง',
        note: 'เบิกเปลี่ยนให้พนักงานใหม่'
    },
    {
        id: 'TXN-1004',
        date: '2026-11-17',
        type: 'IN',
        productCode: 'P007',
        productName: 'กล่องพัสดุ เบอร์ 00 (แพ็ค 20 ใบ)',
        quantity: 50,
        operator: 'กานดา พนักงานคลัง',
        note: 'รับเข้าจากโรงงานผลิตกล่อง'
    }
];

/**
 * State Management จำลองฝั่ง Client
 * ใช้ sessionStorage เพื่อให้คงสถานะระหว่างการทดสอบในแท็บเดียวกัน
 * และสามารถกดปุ่ม "รีเซ็ตข้อมูลจำลอง" ได้ตลอดเวลา
 */
const STORAGE_KEYS = {
    PRODUCTS: 'ims_mock_products',
    CATEGORIES: 'ims_mock_categories',
    USERS: 'ims_mock_users',
    TRANSACTIONS: 'ims_mock_transactions',
    AUTH: 'ims_mock_auth'
};

const MockStore = {
    // โหลดข้อมูลสินค้า
    getProducts() {
        const stored = sessionStorage.getItem(STORAGE_KEYS.PRODUCTS);
        if (stored) {
            try { return JSON.parse(stored); } catch (e) { /* fallback */ }
        }
        this.saveProducts(DEFAULT_PRODUCTS);
        return [...DEFAULT_PRODUCTS];
    },

    saveProducts(products) {
        sessionStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    },

    // โหลดหมวดหมู่
    getCategories() {
        const stored = sessionStorage.getItem(STORAGE_KEYS.CATEGORIES);
        if (stored) {
            try { return JSON.parse(stored); } catch (e) { /* fallback */ }
        }
        return [...DEFAULT_CATEGORIES];
    },

    // โหลดผู้ใช้
    getUsers() {
        const stored = sessionStorage.getItem(STORAGE_KEYS.USERS);
        if (stored) {
            try { return JSON.parse(stored); } catch (e) { /* fallback */ }
        }
        return [...DEFAULT_USERS];
    },

    // โหลดประวัติความเคลื่อนไหว
    getTransactions() {
        const stored = sessionStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
        if (stored) {
            try { return JSON.parse(stored); } catch (e) { /* fallback */ }
        }
        this.saveTransactions(DEFAULT_TRANSACTIONS);
        return [...DEFAULT_TRANSACTIONS];
    },

    saveTransactions(txns) {
        sessionStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(txns));
    },

    // ผู้ใช้ที่เข้าสู่ระบบปัจจุบัน
    getCurrentUser() {
        const stored = sessionStorage.getItem(STORAGE_KEYS.AUTH);
        if (stored) {
            try { return JSON.parse(stored); } catch (e) { /* fallback */ }
        }
        // เริ่มต้นให้เป็น admin เพื่อความสะดวกในการทดสอบทุกฟังก์ชันทันที
        const defaultUser = DEFAULT_USERS[0];
        this.setCurrentUser(defaultUser);
        return defaultUser;
    },

    setCurrentUser(user) {
        if (user) {
            sessionStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(user));
        } else {
            sessionStorage.removeItem(STORAGE_KEYS.AUTH);
        }
    },

    // รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้น
    resetAll() {
        sessionStorage.removeItem(STORAGE_KEYS.PRODUCTS);
        sessionStorage.removeItem(STORAGE_KEYS.CATEGORIES);
        sessionStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
        sessionStorage.removeItem(STORAGE_KEYS.USERS);
        this.saveProducts(DEFAULT_PRODUCTS);
        this.saveTransactions(DEFAULT_TRANSACTIONS);
        return {
            products: [...DEFAULT_PRODUCTS],
            transactions: [...DEFAULT_TRANSACTIONS]
        };
    }
};

window.MOCK_CONFIG = MOCK_CONFIG;
window.MockStore = MockStore;
