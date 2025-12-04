// js/main.js
import initAuth, { confirmLogout } from './auth.js';
import initOrders, { loadDashboard } from './orders.js';
import { updateAuthStatusUI, showMessage } from './ui.js';
import { state, loadLoginCookie } from './state.js';

const VIEW_PATH = '/views/';
const DEFAULT_VIEW = 'order-form'; // show order form when logged in

// Protected routes that require authentication
// Note: `change-password` must remain accessible from the login page,
// so it should NOT be a protected route.
const PROTECTED_ROUTES = ['order-form', 'dashboard'];

// Track loading state to prevent double-clicks
let isLoadingView = false;

// simple client-side router: load a view HTML and init its module
export async function loadView(viewName, options = {}) {
  // Check if user is trying to access a protected route without authentication
  if (PROTECTED_ROUTES.includes(viewName) && !state.IS_LOGGED_IN) {
    showMessage('⚠ Cảnh báo', 'Vui lòng đăng nhập để truy cập trang này.');
    // Force redirect to login
    return loadView('login');
  }

  // Prevent multiple simultaneous requests
  if (isLoadingView) return;
  isLoadingView = true;

  try {
    // Disable buttons during transition
    const buttons = document.querySelectorAll('button');
    buttons.forEach(btn => btn.disabled = true);

    // fetch view HTML
    const resp = await fetch(`${VIEW_PATH}${viewName}.html`, {cache: "no-store"});
    if (!resp.ok) {
      throw new Error(`Không load được view: ${viewName}`);
    }
    const html = await resp.text();
    const appContainer = document.getElementById('app');
    
    // Add fade out animation before switching content
    appContainer.style.opacity = '0';
    appContainer.style.transition = 'opacity 0.2s ease';
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    appContainer.innerHTML = html;
    appContainer.style.opacity = '1';

    // Update body class to reflect current view
    document.body.className = `view-${viewName}`;

    // after injecting HTML, run module init for that view
    if (viewName === 'login') {
      initAuth(); // will attach handlers for login view
    } else if (viewName === 'change-password') {
      initAuth(); // change password form handled by auth module too
    } else if (viewName === 'order-form') {
      initOrders(); // order form init
    } else if (viewName === 'dashboard') {
      // ensure user is logged in
      if (!state.IS_LOGGED_IN) {
        showMessage('Lỗi truy cập', 'Vui lòng đăng nhập để xem Dashboard.');
        navigateTo('login');
        return;
      }
      await loadDashboard(); // loads orders into dashboard view
    }

    // update header UI (login button / user-info)
    updateAuthStatusUI();

    // update URL (history)
    const url = `#${viewName}`;
    if (location.hash !== url) history.pushState({view:viewName}, '', url);

  } catch (err) {
    console.error('loadView error', err);
    showMessage('Lỗi', err.message || 'Không thể load view.');
  } finally {
    isLoadingView = false;
    // Re-enable buttons after transition
    const buttons = document.querySelectorAll('button');
    buttons.forEach(btn => btn.disabled = false);
  }
}

// small helper to navigate from other modules
export function navigateTo(viewName) {
  return loadView(viewName);
}

// attach header button events and handle popstate
function initShell() {
  const loginBtn = document.getElementById('login-btn');
  const logoutLink = document.getElementById('logout-link');

  if (loginBtn) {
    loginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (state.IS_LOGGED_IN) {
        // if already logged in -> go to order form
        loadView('order-form');
      } else {
        loadView('login');
      }
    });
  }

  if (logoutLink) {
    logoutLink.addEventListener('click', (e) => {
      e.preventDefault();
      // call imported confirmLogout directly (available even if initAuth wasn't run)
      if (typeof confirmLogout === 'function') confirmLogout();
    });
  }

  // on back/forward navigation
  window.addEventListener('popstate', (ev) => {
    const view = (ev.state && ev.state.view) || location.hash.replace('#','') || (state.IS_LOGGED_IN ? 'order-form' : 'login');
    loadView(view);
  });
}

// start the app
window.addEventListener('DOMContentLoaded', () => {
  // Load login state from localStorage cookie before initializing the app
  loadLoginCookie();
  
  initShell();
  // choose initial view: hash -> if logged in show order form -> else login
  const initialHash = location.hash.replace('#','');
  const initialView = initialHash || (state.IS_LOGGED_IN ? DEFAULT_VIEW : 'login');
  loadView(initialView);
});

// expose navigateTo globally so modules can call it (orders/auth call it after success)
window.navigateTo = navigateTo;
