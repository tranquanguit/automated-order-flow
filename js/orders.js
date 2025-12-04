import { POST_URL } from './config.js';
import { state } from './state.js';
import { productDropdownHTML, showMessage, closeModal, updateAuthStatusUI, openModal } from './ui.js';

let isSubmitting = false; // prevent double-submission

function displayFileName() {
    const fileInput = document.getElementById('shipping-file');
    const display = document.getElementById('file-name-display');
    state.fileBase64 = null;
    state.fileName = null;

    if (fileInput && fileInput.files.length > 0) {
        const file = fileInput.files[0];
        state.fileName = file.name;

        // check size (max 10MB)
        if (file.size > 1024 * 1024 * 10) {
            showMessage("Lỗi File", "File quá lớn! Vui lòng chọn file dưới 10MB.");
            fileInput.value = '';
            if (display) display.textContent = '';
            return;
        }

        if (display) display.textContent = `✓ Đã chọn: ${state.fileName}`;

        const reader = new FileReader();
        reader.onload = function (event) {
            const base64String = event.target.result.split(',')[1];
            state.fileBase64 = base64String;
        };
        reader.onerror = function () {
            showMessage("Lỗi", "Không thể đọc file.");
            fileInput.value = '';
            if (display) display.textContent = '';
        };
        reader.readAsDataURL(file);
    } else {
        if (display) display.textContent = '';
    }
}

function addOrder() {
    const ordersContainer = document.getElementById("orders");
    if (!ordersContainer) return;
    
    if (ordersContainer.childElementCount >= 10) {
        showMessage("Cảnh báo", "Tối đa 10 loại đơn hàng!");
        return;
    }

    const currentIndex = state.orderIndex;
    const div = document.createElement("div");
    div.className = "order-block";
    div.id = `order_${currentIndex}`;

    div.innerHTML = `
    <div class="title-row">
      <h3 class="title-small">📌 Loại đơn ${currentIndex + 1}</h3>
      <button class="btn-action btn-delete" type="button" onclick="window.removeOrder(${currentIndex})">🗑 Xóa</button>
    </div>

    <div class="grid">
      <div>
        <label class="label">Số đơn gộp:</label>
        <input type="number" class="numOrder" value="1" min="1" max="100">
      </div>
    </div>

    <label class="label">Danh sách Sản phẩm:</label>
    <div class="product-list"></div>

    <div class="mt">
      <button class="btn-action btn-add" type="button" onclick="window.addProduct(${currentIndex})" style="width:100%">➕ Thêm Sản Phẩm</button>
    </div>
  `;

    ordersContainer.appendChild(div);
    addProduct(currentIndex);
    state.orderIndex++;
}

function removeOrder(i) {
    const el = document.getElementById(`order_${i}`);
    if (el) el.remove();
}

function addProduct(orderId) {
    const orderDiv = document.getElementById(`order_${orderId}`);
    if (!orderDiv) return;
    const productList = orderDiv.querySelector(".product-list");
    if (!productList) return;

    if (productList.childElementCount >= 10) {
        showMessage("Cảnh báo", "Tối đa 10 sản phẩm mỗi loại đơn!");
        return;
    }

    const row = document.createElement("div");
    row.className = "product-row";

    // create dropdown element from HTML string
    const wrapper = document.createElement('div');
    wrapper.innerHTML = productDropdownHTML();
    const selectEl = wrapper.firstElementChild;
    selectEl.classList.add('productName');

    const qtyInput = document.createElement('input');
    qtyInput.type = 'number';
    qtyInput.className = 'productQty';
    qtyInput.placeholder = 'SL';
    qtyInput.value = 1;
    qtyInput.min = 1;
    qtyInput.max = 999;
    
    // Add change listener to validate input
    qtyInput.addEventListener('change', (e) => {
        const val = parseInt(e.target.value);
        if (isNaN(val) || val < 1) e.target.value = 1;
        if (val > 999) e.target.value = 999;
    });

    const removeBtn = document.createElement('button');
    removeBtn.className = 'btn-action btn-delete';
    removeBtn.type = 'button';
    removeBtn.innerHTML = '&times;';
    removeBtn.title = 'Xóa sản phẩm này';
    removeBtn.addEventListener('click', () => row.remove());

    row.appendChild(selectEl);
    row.appendChild(qtyInput);
    row.appendChild(removeBtn);

    productList.appendChild(row);
}

function getOrderData() {
    const delivery = document.getElementById("delivery") ? document.getElementById("delivery").value : '';
    const customer = state.CURRENT_USER_PHONE;

    const allOrders = [];
    let hasValidOrder = false;

    document.querySelectorAll(".order-block").forEach(block => {
        const numOrderInput = block.querySelector(".numOrder");
        const numOrder = parseInt(numOrderInput.value);

        if (numOrder <= 0 || isNaN(numOrder)) {
            numOrderInput.value = 1;
            showMessage("Lỗi dữ liệu", "Số đơn gộp phải là số dương!");
            return;
        }

        const products = [];
        let hasProductInOrder = false;
        block.querySelectorAll(".product-row").forEach(pr => {
            const sel = pr.querySelector(".productName");
            const name = sel ? sel.value : '';
            const qtyInput = pr.querySelector(".productQty");
            const qty = parseInt(qtyInput.value);

            if (name && qty > 0) {
                products.push({ name, qty });
                hasProductInOrder = true;
            } else if (name && (qty <= 0 || isNaN(qty))) {
                qtyInput.value = 1;
                showMessage("Lỗi dữ liệu", `Số lượng sản phẩm "${name}" phải là số dương!`);
            }
        });

        if (hasProductInOrder) {
            allOrders.push({ numOrder, products });
            hasValidOrder = true;
        }
    });

    if (!hasValidOrder) {
        showMessage("Cảnh báo", "Chưa có loại đơn hàng nào hợp lệ (hoặc chưa chọn sản phẩm nào).");
        return null;
    }

    return {
        customer,
        delivery,
        orders: allOrders,
        shippingFile: state.fileBase64,
        shippingFileName: state.fileName
    };
}

function prepareAndShowConfirmation() {
    if (!state.IS_LOGGED_IN) {
        showMessage("Lỗi truy cập", "Vui lòng đăng nhập trước khi gửi đơn hàng.");
        return;
    }

    const data = getOrderData();
    if (!data) return;

    const confirmationContent = document.getElementById('confirmation-content');
    let html = '';

    html += `<div class="summary-block">
    <p><strong>Đơn vị gửi:</strong> <span style="color:green;font-weight:600">${state.CURRENT_USER}</span></p>
    <p><strong>SĐT Khách:</strong> <span style="color:#2563eb">${data.customer}</span></p>
    <p><strong>Nguồn đơn:</strong> ${data.delivery}</p>
    <p><strong>File Vận Đơn:</strong> <span style="font-weight:600">${data.shippingFileName || 'Không có file đính kèm'}</span></p>
  </div>`;

    html += '<p style="font-weight:700;margin-top:12px;color:#1e40af">Chi tiết các Loại Đơn:</p>';
    data.orders.forEach((order, index) => {
        html += `<div class="order-detail">
      <p style="font-weight:600">📌 Loại đơn ${index + 1} (Số đơn gộp: ${order.numOrder})</p>
      <ul>`;
        order.products.forEach(product => {
            html += `<li><strong>${product.name}</strong>: x${product.qty}</li>`;
        });
        html += `</ul></div>`;
    });

    if (confirmationContent) confirmationContent.innerHTML = html;
    openModal('confirmation-modal');

    // Re-bind modal buttons to the order-confirmation behavior.
    // The confirmation modal is reused for logout confirmation which can
    // override the confirm button handler; ensure it calls submitAll here.
    const confirmBtn = document.getElementById('confirm-send-button');
    if (confirmBtn) {
        confirmBtn.textContent = 'Xác Nhận và Gửi Đơn';
        confirmBtn.onclick = () => { if (typeof window.submitAll === 'function') window.submitAll(); };
        confirmBtn.disabled = false;
    }
    const cancelBtn = document.querySelector('#confirmation-modal .btn-ghost');
    if (cancelBtn) {
        cancelBtn.onclick = () => { closeModal('confirmation-modal'); };
    }
}

function submitAll() {
    if (isSubmitting) return; // Prevent double submission
    
    const data = getOrderData();
    if (!data) {
        closeModal('confirmation-modal');
        return;
    }

    isSubmitting = true;
    const confirmButton = document.getElementById('confirm-send-button');
    if (confirmButton) {
        confirmButton.innerHTML = '⏳ Đang Gửi...';
        confirmButton.disabled = true;
    }

    const dataToSend = {
        action: "submitOrder",
        user: state.CURRENT_USER_PHONE,
        customer: data.customer,
        delivery: data.delivery,
        orders: data.orders,
        shippingFile: data.shippingFile,
        shippingFileName: data.shippingFileName
    };

    fetch(POST_URL, {
        method: "POST",
        body: JSON.stringify(dataToSend)
    })
        .then(r => {
            if (!r.ok) {
                throw new Error(`Server responded with status: ${r.status}`);
            }
            return r.json();
        })
        .then(res => {
            if (res.status === "success") {
                showMessage("✓ Thành công", "Đơn hàng đã được gửi thành công!");
                closeModal('confirmation-modal');
                if (typeof window.navigateTo === 'function') {
                    setTimeout(() => window.navigateTo('dashboard'), 800);
                }
            } else {
                showMessage("❌ Lỗi Gửi Đơn", res.message || "Đã xảy ra lỗi không xác định từ máy chủ.");
            }
        })
        .catch(err => {
            console.error("Fetch Error:", err);
            showMessage("❌ Lỗi Kết Nối", "Không thể kết nối đến máy chủ: " + err.message);
        })
        .finally(() => {
            isSubmitting = false;
            if (confirmButton) {
                confirmButton.innerHTML = 'Xác Nhận và Gửi Đơn';
                confirmButton.disabled = false;
            }
        });
}

function initOrders() {
    // Check if user is authenticated before initializing
    if (!state.IS_LOGGED_IN) {
        showMessage('Lỗi truy cập', 'Vui lòng đăng nhập để tạo đơn hàng.');
        if (typeof window.navigateTo === 'function') {
            setTimeout(() => window.navigateTo('login'), 800);
        }
        return;
    }

    // wire up file change
    const fileInput = document.getElementById('shipping-file');
    if (fileInput) fileInput.addEventListener('change', displayFileName);

    // wire up add order button
    const addOrderBtn = document.getElementById('add-order-btn');
    if (addOrderBtn) addOrderBtn.addEventListener('click', addOrder);

    // wire up confirm button
    const confirmBtn = document.getElementById('prepare-confirm-btn');
    if (confirmBtn) confirmBtn.addEventListener('click', prepareAndShowConfirmation);

    // expose functions to window for compatibility
    exposeOrdersFunctionsToWindow();
}

// Expose functions globally so inline onclick in HTML still works
export function exposeOrdersFunctionsToWindow() {
    if (typeof window !== 'undefined') {
        window.displayFileName = displayFileName;
        window.addOrder = addOrder;
        window.removeOrder = removeOrder;
        window.addProduct = addProduct;
        window.getOrderData = getOrderData;
        window.prepareAndShowConfirmation = prepareAndShowConfirmation;
        window.submitAll = submitAll;
        window.updateAuthStatus = updateAuthStatusUI;
    }
}

export async function loadDashboard() {
    const container = document.getElementById('dashboard-orders');
    if (!container) return;
    container.innerHTML = '<p style="text-align:center;color:#6b7280">⏳ Đang tải đơn hàng...</p>';

    // Ensure the "Tạo Đơn Mới" button navigates to the order form.
    // Views contain inline scripts that may not execute when injected via innerHTML,
    // so attach the handler here to guarantee the navigation works.
    const backToCreateBtn = document.getElementById('back-to-create');
    if (backToCreateBtn) {
        backToCreateBtn.removeEventListener('click', backToCreateBtn._lc_handler);
        const handler = (e) => {
            e.preventDefault();
            if (window.navigateTo) window.navigateTo('order-form');
        };
        backToCreateBtn._lc_handler = handler; // store to allow removal later
        backToCreateBtn.addEventListener('click', handler);
    }

    try {
        const payload = { action: 'getOrders', user: state.CURRENT_USER_PHONE };
        const r = await fetch(POST_URL, { method: 'POST', body: JSON.stringify(payload) });
        const res = await r.json();
        const orders = res.orders || [];
        
        if (!orders.length) {
            container.innerHTML = '<p style="text-align:center;color:#6b7280">📭 Không có đơn hàng nào.</p>';
            return;
        }
        
        container.innerHTML = orders.map((o, idx) => {
            const productsHtml = o.orders?.map(lo => lo.products.map(p => `<li>${p.name} x${p.qty}</li>`).join('')).join('');
            return `<div class="dashboard-item"><h4>📦 Đơn ${idx + 1} - ${o.delivery || 'Khác'}</h4><ul>${productsHtml || ''}</ul></div>`;
        }).join('');
    } catch (err) {
        console.error(err);
        container.innerHTML = '<p style="text-align:center;color:#ef4444">❌ Không thể tải đơn hàng.</p>';
    }
}

export default function () {
    initOrders();
}
