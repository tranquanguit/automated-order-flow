export const state = {
  orderIndex: 0,
  fileBase64: null,
  fileName: null,

  IS_LOGGED_IN: false,
  CURRENT_USER: null,
  CURRENT_USER_PHONE: null
};

// Login persistence using localStorage
const LOGIN_STORAGE_KEY = 'dropship_login_session';
const LOGIN_EXPIRY_DAYS = 7; // Cookie expires after 7 days

export function saveLoginCookie() {
  try {
    const loginData = {
      userName: state.CURRENT_USER,
      userPhone: state.CURRENT_USER_PHONE,
      timestamp: Date.now(),
      expiresAt: Date.now() + (LOGIN_EXPIRY_DAYS * 24 * 60 * 60 * 1000)
    };
    localStorage.setItem(LOGIN_STORAGE_KEY, JSON.stringify(loginData));
  } catch (err) {
    console.error('Failed to save login cookie:', err);
  }
}

export function loadLoginCookie() {
  try {
    const stored = localStorage.getItem(LOGIN_STORAGE_KEY);
    if (!stored) return false;
    
    const loginData = JSON.parse(stored);
    
    // Check if cookie has expired
    if (Date.now() > loginData.expiresAt) {
      clearLoginCookie();
      return false;
    }
    
    // Restore login state
    state.IS_LOGGED_IN = true;
    state.CURRENT_USER = loginData.userName;
    state.CURRENT_USER_PHONE = loginData.userPhone;
    return true;
  } catch (err) {
    console.error('Failed to load login cookie:', err);
    clearLoginCookie();
    return false;
  }
}

export function clearLoginCookie() {
  try {
    localStorage.removeItem(LOGIN_STORAGE_KEY);
    state.IS_LOGGED_IN = false;
    state.CURRENT_USER = null;
    state.CURRENT_USER_PHONE = null;
  } catch (err) {
    console.error('Failed to clear login cookie:', err);
  }
}
