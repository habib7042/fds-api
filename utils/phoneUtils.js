const normalizeBdPhone = (input) => {
  if (!input) return null;
  const digits = input.replace(/\D/g, '');
  if (digits.startsWith('880')) {
    return `+${digits}`;
  }
  if (digits.length === 10 && ['1', '3', '4', '5', '6', '7', '8', '9'].includes(digits[0])) {
    return `+8801${digits.substring(1)}`;
  }
  if (digits.length === 11 && digits.startsWith('01')) {
    return `+88${digits}`;
  }
  return `+880${digits}`;
};

const validateBdPhone = (phone) => {
  if (!phone) return false;
  const normalized = normalizeBdPhone(phone);
  if (!normalized) return false;
  const regex = /^\+8801[3-9]\d{8}$/;
  return regex.test(normalized);
};

const validatePin = (pin) => {
  if (!pin) return false;
  const regex = /^\d{4}$/;
  return regex.test(pin);
};

module.exports = {
  normalizeBdPhone,
  validateBdPhone,
  validatePin,
};
