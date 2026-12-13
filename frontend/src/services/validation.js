export const ALLOWED_EMAIL_DOMAINS = [
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.uk',
  'outlook.com',
  'hotmail.com',
  'hotmail.co.uk',
  'live.com',
  'live.co.uk',
  'icloud.com',
  'me.com',
  'proton.me',
  'protonmail.com',
  'aol.com',
  'msn.com',
  'cinebook.local'
];

export function validateEmail(rawEmail) {
  const email = (rawEmail || '').trim().toLowerCase();
  if (!email) {
    return 'Email address is required.';
  }
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (!emailRegex.test(email)) {
    return 'Enter a valid email format (e.g. name@gmail.com).';
  }
  const domain = email.split('@')[1];
  const isRecognised = ALLOWED_EMAIL_DOMAINS.includes(domain);

  if (!isRecognised) {
    return 'Please use a valid email provider (e.g. @gmail.com, @yahoo.com, @outlook.com, @hotmail.com, or @icloud.com).';
  }
  return '';
}

export function validateFullName(rawName) {
  const name = (rawName || '').trim();
  if (name.length < 2) {
    return 'Full name must be at least 2 characters.';
  }
  if (!/^[A-Za-z][A-Za-z\s'-]{1,59}$/.test(name)) {
    return 'Name should contain letters and spaces only.';
  }
  return '';
}

export function validatePassword(password, isRegister = false) {
  if (!password || password.length < 6) {
    return 'Password must be at least 6 characters.';
  }
  if (isRegister && (!/[A-Za-z]/.test(password) || !/\d/.test(password))) {
    return 'Password must include at least one letter and one number.';
  }
  return '';
}

export function formatCardNumber(value) {
  const digits = (value || '').replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiry(value) {
  const digits = (value || '').replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export function validateCardDetails({ cardName, cardNumber, expiry, cvv, postcode }) {
  const errors = {};
  const nameErr = validateFullName(cardName);
  if (nameErr) errors.cardName = nameErr;

  const digits = (cardNumber || '').replace(/\s/g, '');
  if (!/^\d{16}$/.test(digits)) {
    errors.cardNumber = 'Card number must be exactly 16 digits.';
  }

  const expMatch = /^(\d{2})\/(\d{2})$/.exec((expiry || '').trim());
  if (!expMatch) {
    errors.expiry = 'Use MM/YY format (e.g. 08/28).';
  } else {
    const month = Number(expMatch[1]);
    const year = 2000 + Number(expMatch[2]);
    const now = new Date();
    const curMonth = now.getMonth() + 1;
    const curYear = now.getFullYear();
    if (month < 1 || month > 12) {
      errors.expiry = 'Expiry month must be between 01 and 12.';
    } else if (year < curYear || (year === curYear && month < curMonth)) {
      errors.expiry = 'This card has expired.';
    }
  }

  if (!/^\d{3}$/.test((cvv || '').trim())) {
    errors.cvv = 'CVV must be 3 digits.';
  }

  if (!postcode || postcode.trim().length < 3) {
    errors.postcode = 'Enter a valid billing postcode or city.';
  }

  return errors;
}
