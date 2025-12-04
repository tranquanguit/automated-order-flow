# User Guide & Visual Guide

This document explains how to use the Dropship App UI and describes the function of the elements on each screen.

---

## Navigation & header

- Top-left: **App title** — simply branding. Clicking is not required for navigation.
- Top-right: **Login / User area**
  - When logged out the `Đăng Nhập` button is visible.
  - When logged in, the user area shows a greeting and `Đăng xuất` link.
  - Clicking `Đăng xuất` opens a confirmation popup. Confirming will clear session and return to the login screen.

Tip: If you are redirected to login when visiting a deep-link (eg `/#order-form`), the app enforces authentication and will take you to the login screen.

---

## Login screen (Đăng Nhập)

Fields:
- `Số điện thoại` (phone): enter a valid Vietnamese phone number (format is loosely validated by `utils.js`).
- `Mật khẩu` (password): your account password.

Buttons/links:
- `Đăng Nhập` button: validates inputs, sends a login request to the configured backend (`js/config.js -> POST_URL`). On success the app saves a local session (localStorage) and navigates to `dashboard`.
- `Đổi mật khẩu?` (Change password): navigates to the change password view. This view is accessible without prior login so users can reset their password.

Behavior & messages:
- Invalid fields will show a small inline message. If login fails from backend, a modal message will show with the error returned.

---

## Change password (Đổi mật khẩu)

Fields:
- `Số điện thoại`: phone number (same validations as login)
- `Mật khẩu mới`: new password
- `Xác nhận mật khẩu`: confirm new password

On success:
- The UI shows a success message: "Bạn đã đổi mật khẩu thành công!" and navigates back to the login screen. The app does not keep you logged in after a password change; you must re-login using the new credentials.

---

## Dashboard

Main purpose: quick overview and starting point for creating orders.

Keys:
- `Tạo Đơn Mới` (Create New Order): opens the order form view.
- Dashboard displays recent stats and existing orders (if backend `getOrders` is implemented).

Behavior:
- The button is wired programmatically after the dashboard view is injected into the DOM (this ensures it works when the router injects HTML).

---

## Order form (Tạo đơn)

Structure:
- Add one or more order blocks — each order contains one or more product rows.
- Each product row includes:
  - product selector / name
  - quantity input
  - price or note field (if your config enables it)
- Optional file upload per order (image attached to order). The UI converts files to base64 before submission and enforces a size limit (client-side) — check `orders.js` for the limit.

Buttons:
- `Thêm Đơn` / `Tạo Đơn Mới`: adds a new order block to the page.
- `Xác nhận & Gửi` (Confirm and Send): prepares the order summary and opens confirmation modal.

Confirmation modal:
- Shows a summarized list of created orders and totals.
- Two actions: `Hủy` (Cancel) and `Xác Nhận và Gửi Đơn` (Confirm & Send). Confirm triggers final POST to the backend.

Behavior notes:
- The confirmation modal uses the global `.modal` container. The JS toggles `.flex` class to show the modal (see `ui.js`). If the modal appears visible by default, ensure `css/modals.css` sets `.modal { display:none }` and `.modal.flex { display:flex }`.

---

## Global modals & notifications

- `custom-modal`: used to display messages and notifications.
- `confirmation-modal`: used for order confirmation and logout confirmation.
- Modals should be shown/hidden via adding/removing the `flex` class (or `hidden`) to maintain consistent behavior after CSS changes.

---

## Accessibility & keyboard

- Input focus styles are provided in `css/responsive.css`. Use Tab to navigate input fields and buttons.
- Buttons have reasonable visual focus outlines. If you modify styles, keep focus outlines intact for keyboard users.

---

## Troubleshooting & tips for users

- If you cannot access a page and are redirected to login, check that you're logged in or that the saved session hasn't expired.
- If the confirmation modal appears immediately on page load, clear browser cache (Ctrl+Shift+R) and confirm `css/modals.css` contains hidden-by-default rules.
- If your file attachments fail to upload, check file size and format; the client converts to base64 which can be large for big images.

If anything in the UI behaves unexpectedly, tell me which screen and what you clicked; I can provide a short step-by-step fix or patch.
# 🚀 Dropship App - Quick Start Guide

## Features Overview

### 🔐 Authentication System
- **Automatic Login Persistence** - Stay logged in for 7 days
- **Session Management** - Secure cookie-based sessions
- **Protected Routes** - Unauthorized access is prevented

### 📦 Order Management
- Create multiple order types in one submission
- Support for multiple products per order
- File attachment for shipping documents
- Order confirmation before submission
- Dashboard to view submitted orders

### 👤 User Management
- Change password functionality
- Secure logout with confirmation
- Session expiration handling

---

## Getting Started

### First Time Users

1. **Access the Application**
   - Open `index.html` in your web browser
   - You'll be redirected to the login page

2. **Login**
   - Enter your phone number (Vietnamese format)
   - Enter your password (minimum 6 characters)
   - Click "Đăng Nhập" (Login)
   - You'll be automatically redirected to the order form

3. **Stay Logged In**
   - Your login is saved automatically for 7 days
   - You won't need to log in again until the session expires
   - Close and reopen the browser - you'll still be logged in!

---

## How to Use

### Creating an Order

1. **Click "Tạo Đơn Hàng" (Create Order)** button
2. **Select Order Source** from the dropdown:
   - Shopee
   - TikTok
   - Lazada
   - Other

3. **Attach Shipping File (Optional)**
   - Click "Chọn File Mã Vận Đơn" (Choose Shipping File)
   - Supported formats: JPG, PNG, PDF, XLS, XLSX
   - Maximum file size: 10MB

4. **Add Order Types**
   - Click "Thêm Loại Đơn" (Add Order Type) button
   - Enter number of combined orders
   - Add products to the order

5. **Add Products to Each Order Type**
   - Click "Thêm Sản Phẩm" (Add Product) for each order
   - Select product from dropdown
   - Enter quantity
   - Remove products using ❌ button

6. **Review and Submit**
   - Click "📤 Gửi Đơn Hàng" (Submit Order)
   - Review all order details in the confirmation dialog
   - Click "Xác Nhận và Gửi Đơn" (Confirm and Send)
   - You'll see a success message
   - Automatically redirected to the dashboard

### Viewing Orders

1. After submitting an order, you'll see the dashboard
2. All your submitted orders are displayed with details
3. Click "Tạo Đơn Mới" (Create New Order) to submit another order

### Changing Password

1. On the login page, click "Đổi mật khẩu?" (Change Password?)
2. Enter your phone number
3. Enter your current password
4. Enter your new password (minimum 6 characters)
5. Confirm the new password
6. Click "Cập Nhật Mật Khẩu" (Update Password)

---

## Login Session Management

### Session Features
- **Duration:** 7 days from last login
- **Automatic Restoration:** Login state restored on page refresh
- **Cross-Tab Synchronization:** Works across multiple browser tabs
- **Device-Specific:** Each device maintains its own session

### Logging Out

1. Click on your phone number in the top-right corner
2. Click "Đăng xuất" (Logout)
3. A confirmation dialog will appear
4. Click "Xác Nhận" (Confirm) to logout
5. You'll be redirected to the login page

### Why Log Out?
- **Security:** When using a shared computer
- **Account Switch:** When another user needs to use the app
- **Device Management:** When selling or giving away your device

---

## Tips & Tricks

### ✅ Best Practices

1. **Use Correct Phone Format**
   - Vietnamese: 0912345678 or +84912345678
   - Invalid format will show an error

2. **Strong Passwords**
   - Use at least 6 characters
   - Mix of letters, numbers, and symbols is recommended

3. **File Attachments**
   - Only attach relevant shipping documents
   - Compress large files before uploading
   - Supported formats are listed clearly

4. **Order Organization**
   - Add order types in logical order
   - Use consistent product selection
   - Review before submission

5. **Confirm Before Submit**
   - Always review the confirmation dialog
   - Check customer phone number
   - Verify product quantities

### ⚠️ Important Notes

- **No Unsaved Work:** Your order is not saved until confirmed
- **Session Timeout:** Session expires after 7 days
- **Logout Reminder:** Log out when using shared computers
- **File Uploads:** Keep files under 10MB for best performance

---

## Troubleshooting

### "Cannot Access Page" Error
- **Cause:** You're not logged in
- **Solution:** Log in again with your credentials

### Login Failed
- **Check:** Phone number format is correct
- **Check:** Password is correct (case-sensitive)
- **Check:** Internet connection is working
- **Contact:** Support if problem persists

### Session Expired
- **Cause:** More than 7 days since last login
- **Solution:** Log in again with your credentials

### File Upload Failed
- **Check:** File size is under 10MB
- **Check:** File format is supported (JPG, PNG, PDF, XLS, XLSX)
- **Solution:** Try again with a different file

### Button Not Responding
- **Try:** Refresh the page (F5)
- **Try:** Clear browser cache
- **Try:** Use a different browser
- **Contact:** Support if problem persists

---

## Security & Privacy

### Your Data is Protected
- ✅ Passwords are never stored locally
- ✅ Session data is encrypted in localStorage
- ✅ All communication with server is secure
- ✅ Auto-logout after 7 days for security

### Privacy Policy
- We don't share your information
- We only collect necessary order information
- Data is used for order processing only

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Tab | Navigate between fields |
| Enter | Submit form |
| Esc | Close modals |
| Ctrl+L | Focus on phone input |
| Ctrl+P | Focus on password input |

---

## Browser Requirements

- **Minimum Version:**
  - Chrome 60+
  - Firefox 55+
  - Safari 11+
  - Edge 15+

- **Recommended:**
  - Modern browsers with latest updates
  - JavaScript enabled
  - Cookies/localStorage enabled

---

## Getting Help

If you encounter any issues:

1. **Check this guide** - Your problem may be covered here
2. **Clear cache** - Sometimes older files cause issues
3. **Try another browser** - To rule out browser-specific issues
4. **Contact support** - With your phone number and description of the issue

---

## FAQ

**Q: Can I use the app on mobile?**
A: Yes! The app is fully responsive on mobile devices.

**Q: Will I stay logged in if I close the browser?**
A: Yes, unless your 7-day session expires.

**Q: Can I have multiple sessions on different devices?**
A: Yes, each device maintains its own session.

**Q: What happens if I clear my browser cache?**
A: You'll be logged out and need to log in again.

**Q: Can I recover a deleted order?**
A: No, deleted orders cannot be recovered. Be careful when deleting.

**Q: What's the maximum number of order types?**
A: 10 order types per submission.

**Q: What's the maximum number of products per order type?**
A: 10 products per order type.

**Q: Can I edit orders after submission?**
A: No, you need to create a new order. Contact support for corrections.

**Q: How long does the session last?**
A: 7 days from your last login.

---

## Version Information

- **App Version:** 2.0 (Optimized)
- **Last Updated:** December 4, 2025
- **Status:** Production Ready ✅

---

**Welcome to Dropship App! Happy ordering! 📦**
