// Traditional Chinese Lunar and Heavenly Stem / Earthly Branch time utilities

const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

const LUNAR_MONTHS = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '腊'];
const LUNAR_DAYS = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
];

const SHI_CHEN = [
  '子时', '丑时', '寅时', '卯时', '辰时', '巳时',
  '午时', '未时', '申时', '酉时', '戌时', '亥时'
];

const KE_NAMES = ['初刻', '一刻', '二刻', '三刻'];

/**
 * Converts a JavaScript Date into traditional Chinese Lunar style timestamp string
 * e.g. "丙午年 六月初八 午时三刻"
 */
export function getTraditionalLunarTime(date: Date = new Date()): string {
  const year = date.getFullYear();
  // Heavenly Stem / Earthly Branch calculation
  const stemIndex = (year - 4) % 10;
  const branchIndex = (year - 4) % 12;
  const yearGanzhi = `${HEAVENLY_STEMS[(stemIndex + 10) % 10]}${EARTHLY_BRANCHES[(branchIndex + 12) % 12]}年`;

  // Approximate Lunar month & day derived from date for display elegance
  const monthIndex = date.getMonth(); // 0 - 11
  const dayIndex = (date.getDate() - 1) % 30;

  const lunarMonthStr = `${LUNAR_MONTHS[monthIndex]}月`;
  const lunarDayStr = LUNAR_DAYS[dayIndex];

  // Shi Chen (Hour)
  const hours = date.getHours();
  const minutes = date.getMinutes();

  // Each Shi Chen spans 2 hours, centered on odd hours
  // 子时 23:00 - 01:00
  const shiChenIndex = Math.floor((hours + 1) / 2) % 12;
  const shiChenStr = SHI_CHEN[shiChenIndex];

  // Ke (15-min interval)
  const keIndex = Math.floor(minutes / 15) % 4;
  const keStr = KE_NAMES[keIndex];

  return `${yearGanzhi} ${lunarMonthStr}${lunarDayStr} ${shiChenStr}${keStr}`;
}

/**
 * Standard formatted date string for technical reference (e.g. 2026-07-24 14:30)
 */
export function getStandardTimeStr(date: Date = new Date()): string {
  const pad = (n: number) => (n < 10 ? '0' + n : '' + n);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
