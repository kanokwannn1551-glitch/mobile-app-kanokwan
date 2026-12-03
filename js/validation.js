/**
 * ====================================================================
 * ระบบจัดการสต็อกสินค้า (Inventory Management System)
 * File: js/validation.js
 * วัตถุประสงค์: ตรวจสอบความถูกต้องของข้อมูลในแบบฟอร์ม (Form Validation)
 * ตามข้อกำหนดใน Requirements.md และ Design.md
 * ====================================================================
 */

const Validator = {
    /**
     * แสดงข้อความแจ้งเตือนข้อผิดพลาดใต้ช่องกรอกข้อมูล
     */
    showError(inputElement, message) {
        if (!inputElement) return;
        inputElement.classList.add('is-invalid');
        inputElement.classList.remove('is-valid');

        // หา container หรือ wrapper ของช่องกรอก
        const formGroup = inputElement.closest('.form-group') || inputElement.parentElement;
        if (!formGroup) return;

        let errorElement = formGroup.querySelector('.field-error-msg');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'field-error-msg';
            formGroup.appendChild(errorElement);
        }
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    },

    /**
     * ล้างข้อความแจ้งเตือนเมื่อข้อมูลถูกต้อง
     */
    clearError(inputElement) {
        if (!inputElement) return;
        inputElement.classList.remove('is-invalid');
        inputElement.classList.add('is-valid');

        const formGroup = inputElement.closest('.form-group') || inputElement.parentElement;
        if (!formGroup) return;

        const errorElement = formGroup.querySelector('.field-error-msg');
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
    },

    /**
     * ล้างสถานะทั้งหมดของฟอร์ม
     */
    resetFormErrors(formElement) {
        if (!formElement) return;
        const inputs = formElement.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.classList.remove('is-invalid', 'is-valid');
        });
        const errorMsgs = formElement.querySelectorAll('.field-error-msg');
        errorMsgs.forEach(msg => {
            msg.textContent = '';
            msg.style.display = 'none';
        });
    },

    /**
     * ตรวจสอบฟอร์มเพิ่ม/แก้ไขสินค้า
     * Acceptance Criteria:
     * - ตรวจสอบข้อมูลที่จำเป็น (รหัส, ชื่อ, ประเภท, ราคา, จำนวน)
     * - ตรวจสอบรหัสสินค้าซ้ำ
     * - ราคาและจำนวนต้องไม่เป็นค่าติดลบ
     */
    validateProductForm({ code, name, category, price, stock, minStock }, existingProducts = [], currentProductId = null) {
        const errors = {};

        // 1. ตรวจสอบรหัสสินค้า
        const trimmedCode = (code || '').trim();
        if (!trimmedCode) {
            errors.code = 'กรุณากรอกรหัสสินค้า';
        } else if (trimmedCode.length < 2) {
            errors.code = 'รหัสสินค้าต้องมีความยาวอย่างน้อย 2 ตัวอักษร';
        } else {
            // ตรวจสอบรหัสซ้ำ
            const isDuplicate = existingProducts.some(p => 
                p.code.toUpperCase() === trimmedCode.toUpperCase() && p.id !== currentProductId
            );
            if (isDuplicate) {
                errors.code = `รหัสสินค้า "${trimmedCode}" มีอยู่ในระบบแล้ว กรุณาใช้รหัสอื่น`;
            }
        }

        // 2. ตรวจสอบชื่อสินค้า
        const trimmedName = (name || '').trim();
        if (!trimmedName) {
            errors.name = 'กรุณากรอกชื่อสินค้า';
        } else if (trimmedName.length < 3) {
            errors.name = 'ชื่อสินค้าต้องมีความยาวอย่างน้อย 3 ตัวอักษร';
        }

        // 3. ตรวจสอบประเภทสินค้า
        if (!category || category === '') {
            errors.category = 'กรุณาเลือกประเภทสินค้า';
        }

        // 4. ตรวจสอบราคา (ห้ามติดลบ)
        if (price === '' || price === null || price === undefined) {
            errors.price = 'กรุณากรอกราคาสินค้า';
        } else {
            const numPrice = Number(price);
            if (isNaN(numPrice)) {
                errors.price = 'ราคาต้องเป็นตัวเลขเท่านั้น';
            } else if (numPrice < 0) {
                errors.price = 'ราคาสินค้าต้องไม่เป็นค่าติดลบ';
            }
        }

        // 5. ตรวจสอบจำนวนสินค้า (ห้ามติดลบ)
        if (stock === '' || stock === null || stock === undefined) {
            errors.stock = 'กรุณากรอกจำนวนสินค้า';
        } else {
            const numStock = Number(stock);
            if (isNaN(numStock) || !Number.isInteger(numStock)) {
                errors.stock = 'จำนวนสินค้าต้องเป็นจำนวนเต็ม';
            } else if (numStock < 0) {
                errors.stock = 'จำนวนสินค้าต้องไม่เป็นค่าติดลบ';
            }
        }

        // 6. ตรวจสอบจุดสั่งซื้อขั้นต่ำ (ถ้ามีกรอก)
        if (minStock !== '' && minStock !== null && minStock !== undefined) {
            const numMinStock = Number(minStock);
            if (isNaN(numMinStock) || numMinStock < 0) {
                errors.minStock = 'ค่าขั้นต่ำแจ้งเตือนต้องเป็นตัวเลขที่มากกว่าหรือเท่ากับ 0';
            }
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    },

    /**
     * ตรวจสอบฟอร์มรับสินค้าเข้า (Stock In)
     */
    validateStockInForm({ productId, quantity, date }) {
        const errors = {};

        if (!productId) {
            errors.productId = 'กรุณาเลือกสินค้าที่ต้องการรับเข้า';
        }

        const numQty = Number(quantity);
        if (!quantity || isNaN(numQty) || !Number.isInteger(numQty) || numQty <= 0) {
            errors.quantity = 'กรุณาระบุจำนวนที่รับเข้าเป็นจำนวนเต็มที่มากกว่า 0';
        }

        if (!date) {
            errors.date = 'กรุณาระบุวันที่รับเข้าสินค้า';
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    },

    /**
     * ตรวจสอบฟอร์มเบิกสินค้าออก (Stock Out)
     * Acceptance Criteria:
     * - ต้องไม่เบิกเกินจำนวนสินค้าคงเหลือ
     * - จำนวนต้องเป็นบวก
     */
    validateStockOutForm({ productId, quantity, currentStock, date }) {
        const errors = {};

        if (!productId) {
            errors.productId = 'กรุณาเลือกสินค้าที่ต้องการเบิกออก';
        }

        const numQty = Number(quantity);
        if (!quantity || isNaN(numQty) || !Number.isInteger(numQty) || numQty <= 0) {
            errors.quantity = 'กรุณาระบุจำนวนที่ต้องการเบิกเป็นจำนวนเต็มที่มากกว่า 0';
        } else if (currentStock !== undefined && numQty > currentStock) {
            errors.quantity = `ไม่สามารถเบิกเกินจำนวนคงเหลือได้ (คงเหลือในคลังเพียง ${currentStock} ชิ้น)`;
        }

        if (!date) {
            errors.date = 'กรุณาระบุวันที่เบิกสินค้า';
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    },

    /**
     * ตรวจสอบแบบฟอร์มเข้าสู่ระบบ (Login)
     */
    validateLoginForm({ username, password }) {
        const errors = {};
        if (!(username || '').trim()) {
            errors.username = 'กรุณากรอกชื่อผู้ใช้งาน';
        }
        if (!(password || '').trim()) {
            errors.password = 'กรุณากรอกรหัสผ่าน';
        }
        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }
};

window.Validator = Validator;
