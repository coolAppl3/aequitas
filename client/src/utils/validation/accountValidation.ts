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
