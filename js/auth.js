import { POST_URL } from './config.js';
import { state, saveLoginCookie, clearLoginCookie, loadLoginCookie } from './state.js';
import { showMessage, closeModal, updateAuthStatusUI, openModal, showConfirmation } from './ui.js';
import { validatePhoneNumber, sanitizeInput } from './utils.js';

let isAuthSubmitting = false; // prevent double-submission

export function logout() {
    clearLoginCookie();
    updateAuthStatusUI();
    showMessage("✓ Đã Đăng Xuất", "Bạn đã đăng xuất thành công.");
    if (typeof window.navigateTo === 'function') {
        setTimeout(() => window.navigateTo('login'), 800);
    }
}

export function confirmLogout() {
    showConfirmation(
        "Xác nhận đăng xuất",
        "Bạn chắc chắn muốn đăng xuất?",
        () => logout()
    );
}

function initAuth() {
    // Login handler
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function (event) {
            event.preventDefault();
            const phone = document.getElementById('login-phone').value.trim();
            const password = document.getElementById('login-password').value;
            
            // Validation
            if (!phone || !password) {
                showMessage("❌ Lỗi", "Vui lòng nhập số điện thoại và mật khẩu.");
                return;
            }
            
            if (!validatePhoneNumber(phone)) {
                showMessage("❌ Lỗi Số Điện Thoại", "Số điện thoại không hợp lệ. Vui lòng nhập lại.");
                return;
            }
            
            if (password.length < 6) {
                showMessage("❌ Lỗi Mật Khẩu", "Mật khẩu phải có ít nhất 6 ký tự.");
                return;
            }

            if (isAuthSubmitting) return; // prevent double-click
            isAuthSubmitting = true;

            const loginButton = document.getElementById('login-submit-btn');
            if (loginButton) {
                loginButton.innerHTML = '⏳ Đang kiểm tra...';
                loginButton.disabled = true;
            }

            const dataToSend = {
                action: "login",
                phone: sanitizeInput(phone),
                password: password
            };

            fetch(POST_URL, {
                method: "POST",
                body: JSON.stringify(dataToSend),
                timeout: 10000 // 10 second timeout
            })
                .then(r => r.json())
                .then(res => {
                    if (res.status === "success") {
                        state.IS_LOGGED_IN = true;
                        state.CURRENT_USER = res.name;
                        state.CURRENT_USER_PHONE = phone;
                        saveLoginCookie(); // Save login to localStorage
                        updateAuthStatusUI();
                        showMessage("✓ Thành công", `Đăng nhập thành công! Chào mừng ${state.CURRENT_USER}.`);
                        if (typeof window.navigateTo === 'function') {
                            setTimeout(() => window.navigateTo('order-form'), 800);
                        }
                    } else {
                        showMessage("❌ Lỗi Đăng Nhập", res.message || "Sai số điện thoại hoặc mật khẩu.");
                    }
                })
                .catch(err => {
                    console.error("Fetch Error:", err);
                    showMessage("❌ Lỗi Kết Nối", "Không thể kết nối đến máy chủ xác thực. Vui lòng thử lại.");
                })
                .finally(() => {
                    isAuthSubmitting = false;
                    if (loginButton) {
                        loginButton.innerHTML = 'Đăng Nhập';
                        loginButton.disabled = false;
                    }
                });
        });
    }

    // Change password handler
    const cpForm = document.getElementById('change-password-form');
    if (cpForm) {
        cpForm.addEventListener('submit', function (event) {
            event.preventDefault();
            const phone = document.getElementById('cp-phone').value.trim();
            const oldPassword = document.getElementById('cp-old-password').value;
            const newPassword = document.getElementById('cp-new-password').value;
            const confirmPassword = document.getElementById('cp-confirm-password').value;

            if (newPassword !== confirmPassword) {
                showMessage("❌ Lỗi", "Mật khẩu mới và xác nhận mật khẩu không khớp.");
                return;
            }
            if (oldPassword === newPassword) {
                showMessage("❌ Lỗi", "Mật khẩu mới phải khác mật khẩu cũ.");
                return;
            }

            if (isAuthSubmitting) return; // prevent double-click
            isAuthSubmitting = true;

            const changeButton = document.getElementById('cp-submit-btn');
            if (changeButton) {
                changeButton.innerHTML = '⏳ Đang cập nhật...';
                changeButton.disabled = true;
            }

            const dataToSend = {
                action: "changePassword",
                phone: phone,
                oldPassword: oldPassword,
                newPassword: newPassword
            };

            fetch(POST_URL, {
                method: "POST",
                body: JSON.stringify(dataToSend)
            })
                .then(r => r.json())
                .then(res => {
                    if (res.status === "success") {
                        // Clear any existing login session and show a clear success message
                        clearLoginCookie();
                        updateAuthStatusUI();
                        showMessage("✓ Thành công", res.message || "Bạn đã đổi mật khẩu thành công!");
                        if (typeof window.navigateTo === 'function') {
                            setTimeout(() => {
                                window.navigateTo('login');
                            }, 800);
                        }
                    } else {
                        showMessage("❌ Lỗi Cập Nhật", res.message || "Không thể cập nhật mật khẩu.");
                    }
                })
                .catch(err => {
                    console.error("Fetch Error:", err);
                    showMessage("❌ Lỗi Kết Nối", "Không thể kết nối đến máy chủ.");
                })
                .finally(() => {
                    isAuthSubmitting = false;
                    if (changeButton) {
                        changeButton.innerHTML = 'Cập Nhật Mật Khẩu';
                        changeButton.disabled = false;
                    }
                });
        });
    }

    // expose functions to window so main.js can call them
    exposeAuthFunctionsToWindow();
}

// Export some functions to global scope for compatibility
export function exposeAuthFunctionsToWindow() {
    if (typeof window !== 'undefined') {
        window.logout = logout;
        window.confirmLogout = confirmLogout;
    }
}

export default initAuth;
