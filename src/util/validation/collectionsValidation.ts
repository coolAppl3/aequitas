import { containsInvalidWhitespace } from './globalValidation';

export function isValidCurrencyCode(value: any): boolean {
  if (typeof value !== 'string') {
    return false;
  }

  const regex: RegExp = /^[A-Z]{3}$/;
  return regex.test(value);
}

export function isValidCollectionTitle(value: any): boolean {
  if (typeof value !== 'string') {
    return false;
  }

  if (containsInvalidWhitespace(value)) {
    return false;
  }

  const regex: RegExp = /^(?=.{1,40}$)(?!.*  )[A-Za-z0-9]+(?: [A-Za-z0-9]+)*$/;
  return regex.test(value);
}
