export interface PhoneCountry {
  iso: string;
  name: string;
  dial: string;
  minDigits: number;
  maxDigits: number;
  pattern?: RegExp;
  hint: string;
}

export const PHONE_COUNTRIES: PhoneCountry[] = [
  { iso: 'IN', name: 'India', dial: '+91', minDigits: 10, maxDigits: 10, pattern: /^[6-9]\d{9}$/, hint: '10-digit WhatsApp number' },
  { iso: 'GB', name: 'United Kingdom', dial: '+44', minDigits: 10, maxDigits: 10, hint: '10-digit WhatsApp number' },
  { iso: 'US', name: 'United States', dial: '+1', minDigits: 10, maxDigits: 10, hint: '10-digit WhatsApp number' },
  { iso: 'AE', name: 'United Arab Emirates', dial: '+971', minDigits: 9, maxDigits: 9, hint: '9-digit WhatsApp number' },
  { iso: 'SG', name: 'Singapore', dial: '+65', minDigits: 8, maxDigits: 8, hint: '8-digit WhatsApp number' },
  { iso: 'AU', name: 'Australia', dial: '+61', minDigits: 9, maxDigits: 9, hint: '9-digit WhatsApp number' },
  { iso: 'DE', name: 'Germany', dial: '+49', minDigits: 10, maxDigits: 11, hint: 'WhatsApp number without country code' },
  { iso: 'CH', name: 'Switzerland', dial: '+41', minDigits: 9, maxDigits: 9, hint: '9-digit WhatsApp number' },
  { iso: 'NL', name: 'Netherlands', dial: '+31', minDigits: 9, maxDigits: 9, hint: '9-digit WhatsApp number' },
  { iso: 'FR', name: 'France', dial: '+33', minDigits: 9, maxDigits: 9, hint: '9-digit WhatsApp number' },
  { iso: 'CA', name: 'Canada', dial: '+1', minDigits: 10, maxDigits: 10, hint: '10-digit WhatsApp number' },
];

export function digitsOnly(value: string) {
  return value.replace(/\D/g, '');
}

export function validateWhatsAppNumber(country: PhoneCountry, nationalNumber: string) {
  const digits = digitsOnly(nationalNumber);
  if (!digits) return 'Enter your WhatsApp number.';
  if (digits.length < country.minDigits || digits.length > country.maxDigits) {
    return `Enter a valid WhatsApp number for ${country.name}.`;
  }
  if (country.pattern && !country.pattern.test(digits)) {
    return `Enter a valid WhatsApp number for ${country.name}.`;
  }
  return '';
}

export function formatWhatsAppNumber(country: PhoneCountry, nationalNumber: string) {
  return `${country.dial} ${digitsOnly(nationalNumber)}`;
}
