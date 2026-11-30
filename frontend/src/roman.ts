const numerals: [number, string][] = [
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
]

/** Roman numeral for rounds and seats (1 → I, 14 → XIV); plain digits from 40 up. */
export function roman(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n >= 40) return String(n)
  let out = ''
  let rest = n
  for (const [value, symbol] of numerals) {
    while (rest >= value) {
      out += symbol
      rest -= value
    }
  }
  return out
}
