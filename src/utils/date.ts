/**
 * Mengembalikan tanggal kalender lokal saat ini dalam format YYYY-MM-DD
 * tanpa pergeseran zona waktu UTC.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const localDate = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(localDate);
}

export function formatFullDisplayDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatMonthYear(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Mengembalikan rentang minggu ISO (Senin s.d. Minggu) untuk tanggal lokal tertentu.
 */
export function getIsoWeekRange(date: Date = new Date()): {
  start: string;
  end: string;
  weekNumber: number;
  isoYear: number;
} {
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayOfWeek = local.getDay() || 7; // Minggu = 7, Senin = 1
  const monday = new Date(local);
  monday.setDate(local.getDate() - (dayOfWeek - 1));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  // Hitung nomor minggu ISO berdasarkan hari Kamis pada minggu yang sama
  const thursday = new Date(monday);
  thursday.setDate(monday.getDate() + 3);
  const isoYear = thursday.getFullYear();
  const jan4 = new Date(isoYear, 0, 4);
  const jan4Day = jan4.getDay() || 7;
  const firstMonday = new Date(isoYear, 0, 4 - (jan4Day - 1));
  const diffDays = Math.round((monday.getTime() - firstMonday.getTime()) / 86_400_000);
  const weekNumber = Math.floor(diffDays / 7) + 1;

  return {
    start: getLocalDateString(monday),
    end: getLocalDateString(sunday),
    weekNumber,
    isoYear,
  };
}

export function getMonthRange(date: Date = new Date()): { start: string; end: string } {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return {
    start: getLocalDateString(start),
    end: getLocalDateString(end),
  };
}
