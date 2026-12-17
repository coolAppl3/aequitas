export function containsInvalidWhitespace(str: string): boolean {
  return /^\s|\s$|\s{2,}/.test(str);
}

export function getDateString(timestamp: number, shortenedMonthName: boolean = false): string {
  const dateObject: Date = new Date(timestamp);

  const monthName: string = shortenedMonthName
    ? getShortMonthName(dateObject)
    : getMonthName(dateObject);
  const date: number = dateObject.getDate();
  const ordinalSuffix: string = getDateOrdinalSuffix(date);
  const year: number = dateObject.getFullYear();

  return `${monthName} ${date}${ordinalSuffix}, ${year}`;
}

function getMonthName(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', { month: 'long' }).format(date);
}

function getShortMonthName(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(date);
}

function getDateOrdinalSuffix(date: number): string {
  if (date % 100 >= 11 && date % 100 <= 13) {
    return 'th';
  }

  if (date % 10 === 1) return 'st';
  if (date % 10 === 2) return 'nd';
  if (date % 10 === 3) return 'rd';

  return 'th';
}
