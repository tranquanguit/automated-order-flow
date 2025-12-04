// Utility functions for the Dropship App

/**
 * Debounce function to prevent excessive function calls
 * @param {Function} func - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function}
 */
export function debounce(func, delay = 300) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Throttle function to limit function execution frequency
 * @param {Function} func - Function to throttle
 * @param {number} limit - Limit in milliseconds
 * @returns {Function}
 */
export function throttle(func, limit = 300) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Validate phone number format (Vietnamese)
 * @param {string} phone - Phone number to validate
 * @returns {boolean}
 */
export function validatePhoneNumber(phone) {
  const phoneRegex = /^(\+?84|0)?[1-9]\d{8,9}$/;
  return phoneRegex.test(phone.replace(/\s+/g, ''));
}

/**
 * Format phone number for display
 * @param {string} phone - Phone number
 * @returns {string}
 */
export function formatPhoneNumber(phone) {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `0${cleaned}`;
  } else if (cleaned.length === 12 && cleaned.startsWith('84')) {
    return `0${cleaned.slice(2)}`;
  }
  return cleaned;
}

/**
 * Check if value is empty or invalid
 * @param {any} value - Value to check
 * @returns {boolean}
 */
export function isEmpty(value) {
  return value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0);
}

/**
 * Safe JSON parse with fallback
 * @param {string} str - JSON string
 * @param {any} fallback - Fallback value if parsing fails
 * @returns {any}
 */
export function safeParse(str, fallback = null) {
  try {
    return JSON.parse(str);
  } catch (e) {
    console.error('JSON parse error:', e);
    return fallback;
  }
}

/**
 * Generate a unique ID
 * @returns {string}
 */
export function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Retry a fetch request with exponential backoff
 * @param {string} url - URL to fetch
 * @param {Object} options - Fetch options
 * @param {number} maxRetries - Maximum number of retries
 * @returns {Promise}
 */
export async function fetchWithRetry(url, options = {}, maxRetries = 3) {
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, options);
      if (response.ok) {
        return response;
      }
      if (response.status === 429 || response.status >= 500) {
        // Retry on rate limit or server error
        throw new Error(`Server error: ${response.status}`);
      }
      return response;
    } catch (error) {
      lastError = error;
      if (i < maxRetries - 1) {
        // Exponential backoff: 1s, 2s, 4s
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
}

/**
 * Sanitize user input to prevent XSS
 * @param {string} str - String to sanitize
 * @returns {string}
 */
export function sanitizeInput(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Get time ago string (e.g., "2 hours ago")
 * @param {Date|number} date - Date object or timestamp
 * @returns {string}
 */
export function getTimeAgo(date) {
  const now = new Date();
  const time = new Date(date);
  const secondsPast = (now - time) / 1000;
  
  if (secondsPast < 60) {
    return `${Math.floor(secondsPast)}s trước`;
  }
  if (secondsPast < 3600) {
    return `${Math.floor(secondsPast / 60)}m trước`;
  }
  if (secondsPast < 86400) {
    return `${Math.floor(secondsPast / 3600)}h trước`;
  }
  if (secondsPast < 604800) {
    return `${Math.floor(secondsPast / 86400)}d trước`;
  }
  
  return time.toLocaleDateString('vi-VN');
}

/**
 * Deep clone an object
 * @param {Object} obj - Object to clone
 * @returns {Object}
 */
export function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime());
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (obj instanceof Object) {
    const clonedObj = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
}
