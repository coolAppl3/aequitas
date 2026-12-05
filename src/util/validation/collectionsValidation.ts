export function isValidCurrencyCode(value: any): boolean {
  if (typeof value !== 'string') {
    return false;
  }

  const regex: RegExp = /^[A-Z]{3}$/;
  return regex.test(value);
}
