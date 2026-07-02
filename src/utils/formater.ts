// 숫자 N자리로 변환(예: 5 -> "05")
function formatToDigits(num: number, digits: number) {
  return String(num).padStart(digits, '0');
}

export const formater = {
  formatToDigits,
};
