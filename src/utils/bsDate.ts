// Accurate Bikram Sambat (BS) month lengths for 2081–2084 BS (2024–2028 AD)
// Anchor: 2024-04-13 AD = 2081-01-01 BS (Baisakh 1, 2081)
const BS_MONTHS_EN = [
  'Baisakh',
  'Jestha',
  'Ashadh',
  'Shrawan',
  'Bhadra',
  'Ashwin',
  'Kartik',
  'Mangsir',
  'Poush',
  'Magh',
  'Falgun',
  'Chaitra',
];

const BS_MONTHS_NE = [
  'वैशाख',
  'जेठ',
  'असार',
  'साउन',
  'भदौ',
  'असोज',
  'कात्तिक',
  'मंसिर',
  'पुस',
  'माघ',
  'फागुन',
  'चैत',
];

const BS_CALENDAR_DAYS: Record<number, number[]> = {
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2083: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
  2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
};

const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toNepaliDigits(val: number | string): string {
  return String(val).replace(/[0-9]/g, (d) => NEPALI_DIGITS[Number(d)] || d);
}

export function adToBsString(dateInput?: Date | string, lang: 'en' | 'ne' = 'en'): string {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) return '';

  const anchorUtc = Date.UTC(2024, 3, 13); // 2024-04-13
  const targetUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  let diffDays = Math.floor((targetUtc - anchorUtc) / 86400000);

  if (diffDays < 0) {
    return `${date.toLocaleDateString()}`;
  }

  let bsYear = 2081;
  let bsMonth = 0;
  let bsDay = 1;

  while (diffDays > 0) {
    const months = BS_CALENDAR_DAYS[bsYear];
    if (!months) break;
    const daysInMonth = months[bsMonth];
    const remainingInMonth = daysInMonth - bsDay + 1;
    if (diffDays >= remainingInMonth) {
      diffDays -= remainingInMonth;
      bsDay = 1;
      bsMonth += 1;
      if (bsMonth >= 12) {
        bsMonth = 0;
        bsYear += 1;
      }
    } else {
      bsDay += diffDays;
      diffDays = 0;
    }
  }

  if (lang === 'ne') {
    return `${toNepaliDigits(bsDay)} ${BS_MONTHS_NE[bsMonth]} ${toNepaliDigits(bsYear)} वि.सं.`;
  }
  return `${BS_MONTHS_EN[bsMonth]} ${bsDay}, ${bsYear} BS`;
}

export function formatAdAndBs(dateInput?: Date | string, lang: 'en' | 'ne' = 'en'): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  const ad = d.toLocaleDateString(lang === 'ne' ? 'en-GB' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  return `${ad} · ${adToBsString(d, lang)}`;
}
