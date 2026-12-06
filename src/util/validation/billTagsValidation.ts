import { BILL_TAGS_COUNT_LIMIT } from '../constants/billConstants';

export function isValidBillTagName(value: any): boolean {
  if (typeof value !== 'string') {
    return false;
  }

  const regex: RegExp = /^[A-Za-z0-9_]{1,50}$/;
  return regex.test(value);
}

export function sanitizeBillTags(tags: string[], itemId: number): [number, string][] {
  const tagsSet: Set<string> = tags
    .slice(0, BILL_TAGS_COUNT_LIMIT)
    .reduce((acc: Set<string>, currentTag: string) => {
      if (!isValidBillTagName(currentTag)) {
        return acc;
      }

      acc.add(currentTag);
      return acc;
    }, new Set<string>());

  const sanitizedTags: [number, string][] = [];

  for (const tag of tagsSet) {
    sanitizedTags.push([itemId, tag]);
  }

  return sanitizedTags;
}
