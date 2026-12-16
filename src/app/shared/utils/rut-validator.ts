export function isValidRut(rut: string): boolean {
  const clean = rut.trim().replace(/\./g, '').toUpperCase();
  const separator = clean.lastIndexOf('-');
  if (separator < 1) return false;

  const number = clean.slice(0, separator);
  const dv = clean.slice(separator + 1);
  if (!/^\d{1,8}$/.test(number) || !/^[0-9K]$/.test(dv)) return false;

  let total = 0;
  let factor = 2;
  for (const digit of [...number].reverse()) {
    total += Number(digit) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }

  const remainder = 11 - (total % 11);
  const expected = remainder === 11 ? '0' : remainder === 10 ? 'K' : String(remainder);
  return dv === expected;
}
