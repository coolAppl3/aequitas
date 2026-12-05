import crypto from 'node:crypto';

export function generateCryptoUuid(): string {
  return crypto.randomUUID();
}

export function generateHexCode(): string {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
}

export function isValidUuid(value: any): boolean {
  if (typeof value !== 'string') {
    return false;
  }

  if (value.length !== 36) {
    return false;
  }

  const regex: RegExp =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return regex.test(value);
}

export function isValidHexCode(value: any): boolean {
  if (typeof value !== 'string') {
    return false;
  }

  const regex: RegExp = /^[A-F0-9]{8}$/;
  return regex.test(value);
}
