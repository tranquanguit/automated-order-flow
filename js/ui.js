import { PRODUCT_LIST } from './config.js';
import { state } from './state.js';

export function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('flex');
  el.classList.add('hidden');
  // Add transition out animation
  el.style.opacity = '1';
}

export function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('flex');
  el.classList.remove('hidden');
  el.style.opacity = '1';
}

export function showMessage(title, message) {
  const modal = document.getElementById('custom-modal');
  if (!modal) {
    console.warn('custom-modal not found');
    return;
  }
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-message').textContent = message;
  openModal('custom-modal');
}

export function showConfirmation(title, message, onConfirm, onCancel = null) {
  const modal = document.getElementById('confirmation-modal');
  if (!modal) {
    console.warn('confirmation-modal not found');
    return;
  }
  
  const confirmationContent = document.getElementById('confirmation-content');
  if (confirmationContent) {
    confirmationContent.innerHTML = `<p style="color:#374151;font-size:14px;line-height:1.6">${message}</p>`;
  }
  
  // Update modal title
  const modalTitle = modal.querySelector('.modal-title');
  if (modalTitle) modalTitle.textContent = title;
  
  // Remove old event listeners by cloning and replacing buttons
  const cancelBtn = modal.querySelector('.btn-ghost');
  const confirmBtn = modal.querySelector('#confirm-send-button');
  
  if (cancelBtn && confirmBtn) {
    const newCancelBtn = cancelBtn.cloneNode(true);
    const newConfirmBtn = confirmBtn.cloneNode(true);
    
    newCancelBtn.textContent = 'Hủy';
    newCancelBtn.onclick = () => {
      closeModal('confirmation-modal');
      if (onCancel) onCancel();
    };
    
    newConfirmBtn.textContent = 'Xác Nhận';
    newConfirmBtn.id = 'confirm-send-button';
    newConfirmBtn.onclick = () => {
      closeModal('confirmation-modal');
      onConfirm();
    };
    
    cancelBtn.replaceWith(newCancelBtn);
    confirmBtn.replaceWith(newConfirmBtn);
  }
  
  openModal('confirmation-modal');
}

export function productDropdownHTML() {
  return `
    <select class="productName">
      <option value="">-- Chọn sản phẩm --</option>
      ${PRODUCT_LIST.map(p => `<option value="${p}">${p}</option>`).join('')}
    </select>
  `;
}

export function updateAuthStatusUI() {
  const loginBtn = document.getElementById('login-btn');
  const userInfo = document.getElementById('user-info');
  const userPhoneSpan = document.getElementById('current-user-phone');

  if (state.IS_LOGGED_IN) {
    if (loginBtn) loginBtn.classList.add('hidden');
    if (userInfo) userInfo.classList.remove('hidden');
    if (userPhoneSpan) userPhoneSpan.textContent = state.CURRENT_USER;
  } else {
    if (loginBtn) loginBtn.classList.remove('hidden');
    if (userInfo) userInfo.classList.add('hidden');
  }
}

