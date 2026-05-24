// Validation helpers
export const validators = {
  email: (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  phone: (phone) => {
    const re = /^[6-9]\d{9}$/;
    return re.test(phone);
  },

  password: (password) => {
    return password.length >= 8;
  },

  required: (value) => {
    return value !== null && value !== undefined && value.toString().trim() !== '';
  },

  min: (value, min) => {
    return value.length >= min;
  },

  max: (value, max) => {
    return value.length <= max;
  },

  number: (value) => {
    return !isNaN(value) && value !== '';
  },
};

// Form helpers
export const formHelpers = {
  getFieldError: (errors, field) => {
    return errors[field]?.[0] || '';
  },

  hasFieldError: (errors, field) => {
    return Boolean(errors[field]);
  },

  getFieldClass: (errors, field) => {
    return hasFieldError(errors, field) ? 'border-red-500' : 'border-slate-700';
  },
};
