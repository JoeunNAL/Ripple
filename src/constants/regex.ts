export const Z_UTC_REGEX = /Z$/i;
export const OFFSET_REGEX = /[+-]\d{2}(?::?\d{2})?$/i; // 오프셋(+09:00, +0900, +09 등) 포함 여부 체크

// 타임존 오프셋(+09:00, -05:00 등) 포함이나 Z를 포함한 utc인지 확인
export const HAS_TIMEZONE_REGEX = new RegExp(
  `(?:${Z_UTC_REGEX.source})|(?:${OFFSET_REGEX.source})`,
  'i',
);
