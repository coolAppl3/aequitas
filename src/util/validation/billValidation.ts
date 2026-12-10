import { containsInvalidWhitespace } from './globalValidation';

export function isValidBillTitle(value: any): boolean {
  if (typeof value !== 'string') {
    return false;
  }

  if (containsInvalidWhitespace(value)) {
    return false;
  }

  const regex: RegExp = /^(?=.{1,40}$)(?!.*  )[A-Za-z]+(?: [A-Za-z]+)*$/;
  return regex.test(value);
}
