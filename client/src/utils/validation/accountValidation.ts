export function validateEmail(value: string): string | null {
  if (value === '') {
    return 'A valid email is required.';
  }

  if (/\s/.test(value)) {
    return 'Email must not contain any whitespace.';
  }

  const regex: RegExp =
    /^(?=.{1,254}$)[a-zA-Z0-9!#$%&'*+/=?^_`{|}~.-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!regex.test(value)) {
    return 'Invalid email format.';
  }

  return null;
}

export function validateNewPassword(value: string): string | null {
  if (value === '') {
    return 'A valid password is required.';
  }

  if (/\s/.test(value)) {
    return 'Password must not contain any whitespace.';
  }

  if (value.length < 8) {
    return 'Password must at least contain 8 characters.';
  }

  if (value.length > 40) {
    return 'Password must not exceed 40 characters.';
  }

  const regex: RegExp = /^[A-Za-z0-9_.!#$&]{8,40}$/;

  if (!regex.test(value)) {
    return 'Only English letters, numbers, and the following symbols are allowed: `_`, `.`, `!`, `#`, `$`, `&`.';
  }

  return null;
}

export function validatePassword(value: string): string | null {
  // meant for sign in attempts - doesn't over-validate

  if (value === '') {
    return 'Password required.';
  }

  if (/\s/.test(value)) {
    return 'Password must not contain any whitespace.';
  }

  if (value.length > 40) {
    return 'Password must not exceed 40 characters.';
  }

  return null;
}

export function validateUsername(value: string): string | null {
  if (value === '') {
    return 'A valid username is required.';
  }

  if (/\s/.test(value)) {
    return 'Username must not contain any whitespace.';
  }

  if (value.length < 5) {
    return 'Username must at least contain 5 characters.';
  }

  if (value.length > 40) {
    return 'Username must not exceed 40 characters.';
  }

  const regex: RegExp = /^[A-Za-z0-9_.]{5,40}$/;

  if (!regex.test(value)) {
    return 'Only English letters, numbers, and the following symbols are allowed: `_`, `.`.';
  }

  return null;
}
