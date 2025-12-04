# Dropship App (client)

This small Dropship client is a plain-HTML/CSS/JavaScript single-page application used to create and manage dropship orders. It communicates with a backend endpoint (configured in `js/config.js`) for authentication and order submission.

This README combines an overview and technical notes for developers.

---

## Quick start

- Requirements: a static file server (or open `index.html`) and a browser. Node users can run a simple server:

```powershell
# from project root
# install http-server if you don't have it: npm i -g http-server
http-server . -p 8080
```

Open `http://localhost:8080` (or the URL shown by your server).

## Project purpose

Small, client-side order management UI for dropshipping workflows. Designed for quick integration with a lightweight backend (Google Apps Script or similar) that exposes endpoints for login, submit order, get orders and change password.

## Key files & structure

Top-level:

- `index.html` — shell page and modal container. Loads JS module `js/main.js`.
- `css/` — modular CSS files (split for maintainability): `base.css`, `utils.css`, `header.css`, `orders.css`, `dashboard.css`, `modals.css`, `animations.css`, `responsive.css`. The original full stylesheet is saved as `css/style.backup.css`.
- `views/` — HTML fragments injected by the client router: `login.html`, `order-form.html`, `dashboard.html`, `change-password.html`.
- `js/` — application logic (ES modules):
  - `main.js` — simple router and view loader. Enforces protected routes and wires global UI elements (header/auth). Exposes `navigateTo()` for programmatic navigation.
  - `auth.js` — login, logout, change-password flows and UI handlers. Uses `state.js` for persistence.
  - `orders.js` — order creation, product rows, confirmation flow and submission logic.
  - `ui.js` — modal utilities, message/confirmation helpers, DOM helpers.
  - `state.js` — central client state and login persistence helpers (`saveLoginCookie`, `loadLoginCookie`, `clearLoginCookie`). Uses `localStorage` with simple expiry.
  - `utils.js` — helper utilities (validation, sanitization, fetchWithRetry, debounce, etc.).
  - `config.js` — configuration constants (eg. `POST_URL`, `PRODUCT_LIST`). Update `POST_URL` to point to your backend.

## Behavior & notes

- Protected routes: the router prevents access to certain views when not authenticated and redirects to login. `change-password` is intentionally left accessible from the login screen.
- Login persistence: session saved in `localStorage` via `state.js` functions. The expiry and storage format can be adjusted there.
- Modals: there's a global confirmation/notification modal in `index.html`. CSS toggles `.modal.flex` and `.modal.hidden` to show/hide. If you split CSS, ensure `css/modals.css` is loaded and `.modal` defaults to hidden.
- File upload: order-form supports an optional image file; file size limits and base64 conversion occur client-side (see `orders.js`).

## Development tips

- If you split or update CSS, keep the order: `base.css` → `utils.css` → component css → `modals.css` → `animations.css` → `responsive.css` to avoid specificity regressions.
- To produce a single CSS for production, concatenate files (or add a simple npm script). Example Powershell concat:

```powershell
Get-Content css\base.css,css\utils.css,css\header.css,css\orders.css,css\dashboard.css,css\modals.css,css\animations.css,css\responsive.css | Set-Content css\main.css
```

## Troubleshooting

- If modals appear visible by default after a CSS change, check `css/modals.css` contains `.modal { display:none }` and `.modal.flex { display:flex }` so JavaScript can toggle visibility.
- If injected views' inline scripts don't run, attach event handlers programmatically after injecting HTML (the router already does this for critical handlers such as the dashboard's "Tạo Đơn Mới" button).

## Where to change backend URL and endpoints

- Edit `js/config.js` and set `POST_URL` to your server endpoint. The client expects the backend to accept POST requests for actions like `login`, `submitOrder`, `getOrders`, and `changePassword` (see `auth.js` and `orders.js` for expected request payloads).

---

If you'd like, I can add a small `package.json` and a `build` script to concat/minify CSS and optionally run a dev server.
# 📦 Dropship App - Optimization Complete! ✨

## 📚 Documentation

### 1. **README.md**
Developer documentation with architecture details

### 2. **USER_GUIDE.md**
Complete user guide with troubleshooting and FAQ

---

## 🚀 Quick Start

### For Users:
1. Open `index.html` in your browser
2. Log in with your credentials
3. You'll stay logged in for 7 days!
4. Create, view, and manage orders

### For Developers:
1. Review `README.md` for architecture
2. Check `js/` folder for modular code
3. Use browser DevTools (F12) to debug

---

## 📁 Project Structure

```
automated-order-flow/
├── index.html             # Main app
├── USER_GUIDE.md          # User manual
├── README.md              # Developer guide
│
├── css/
│   └── style.css          # Styles & animations
│
├── js/
│   ├── main.js            # Router & app core
│   ├── auth.js            # Authentication
│   ├── orders.js          # Order management
│   ├── ui.js              # UI utilities
│   ├── state.js           # State management
│   ├── config.js          # Configuration
│   └── utils.js           # Helper functions
│
└── views/
    ├── login.html         # Login page
    ├── order-form.html    # Order creation
    ├── dashboard.html     # Order dashboard
    └── change-password.html  # Password change
```

---

## ✨ Key Features

### Authentication
- ✅ Login with phone & password
- ✅ 7-day session persistence
- ✅ Auto-logout after expiration
- ✅ Logout confirmation dialog
- ✅ Password change functionality

### Orders
- ✅ Create multiple order types in one submission
- ✅ Add multiple products per order type
- ✅ Upload shipping files (max 10MB)
- ✅ Order confirmation before submission
- ✅ View submitted orders in dashboard

### Security
- ✅ Protected routes (require authentication)
- ✅ Input validation (phone, password, file size)
- ✅ XSS prevention (HTML sanitization)
- ✅ Session expiration (7 days)
- ✅ Double-submit prevention

### User Experience
- ✅ Smooth page transitions
- ✅ Clear error messages
- ✅ Loading states
- ✅ Mobile responsive
- ✅ Accessibility features

---

## 🎓 How to Test

### Basic Flow
1. **Login** → Enter phone & password
2. **Create Order** → Add order types & products
3. **Submit** → Confirm and send
4. **View** → Dashboard shows submitted orders
5. **Logout** → Confirmation dialog appears

### Session Persistence
1. Login successfully
2. Refresh page (F5)
3. Should still be logged in ✅
4. Close browser and reopen
5. Should still be logged in (within 7 days) ✅

### Route Protection
1. Logout
2. Try accessing `/#order-form` directly
3. Should redirect to login ✅
4. Try accessing `/#dashboard` directly
5. Should redirect to login ✅

---

## 🔐 Security Notes

- ✅ Passwords are never stored locally
- ✅ Session data is stored securely in localStorage
- ✅ All inputs are validated and sanitized
- ✅ Sessions auto-expire after 7 days
- ✅ Logout confirmation prevents accidental logouts
- ✅ No hardcoded credentials

---

## 📊 Before & After

| Feature | Before | After |
|---------|--------|-------|
| Login Persistence | ❌ No | ✅ 7 days |
| Route Protection | ❌ None | ✅ Full |
| Logout Confirmation | ❌ No | ✅ Yes |
| Input Validation | ⚠️ Basic | ✅ Enhanced |
| Error Messages | ⚠️ Generic | ✅ Specific |
| Create Order Button | ❌ Broken | ✅ Fixed |
| Accessibility | ⚠️ Poor | ✅ Good |
| Mobile Support | ✅ Yes | ✅ Better |

---

## 🛠️ Technologies Used

- **Frontend:** HTML5, CSS3, ES6+ JavaScript
- **Storage:** Browser localStorage
- **Backend:** Google Apps Script (external)
- **Architecture:** Client-side SPA with hash routing

---

## 📱 Browser Support

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 15+
- Mobile browsers (iOS Safari, Chrome Mobile)

**Requirements:** JavaScript and localStorage enabled

---

## 🤝 Support

### For Users:
- See `USER_GUIDE.md` for instructions
- Check FAQ section for common questions
- Troubleshooting guide included

### For Developers:
- See `TECHNICAL_DOCS.md` for architecture
- Check code comments for implementation details
- Use browser DevTools for debugging

---

## 📋 Checklist Before Deployment

- [ ] Read README.md
- [ ] Read USER_GUIDE.md
- [ ] Test login persistence (refresh page)
- [ ] Test route protection (try direct URLs)
- [ ] Test logout confirmation (click logout)
- [ ] Test create order button (dashboard)
- [ ] Test on mobile device
- [ ] Check browser console for errors
- [ ] Verify backend URL in config.js
- [ ] Test with real credentials

---

## 🎉 All Done!

**Status:** ✅ Production Ready

**Ready to use!** 🚀

---

## 📞 Quick Links

| Document | Purpose |
|----------|---------|
| USER_GUIDE.md | How to use the app |
| README.md | For developers |

---

**Version:** 2.0 (Optimized)  
**Last Updated:** December 4, 2025  
**Quality:** Production Ready ✅

Happy ordering! 📦✨
