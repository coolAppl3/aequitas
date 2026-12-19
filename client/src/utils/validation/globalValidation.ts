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

export function containsInvalidWhitespace(str: string): boolean {
  return /^\s|\s$|\s{2,}/.test(str);
}
