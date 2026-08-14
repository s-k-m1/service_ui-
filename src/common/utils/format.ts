const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const numberFormatter = new Intl.NumberFormat('en-US')

export function formatNumber(value: number): string {
  return numberFormatter.format(value)
}

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value)
}

export function formatCurrencyWith(value: number, symbol: string): string {
  return `${symbol}${numberFormatter.format(value)}`
}

const moneySymbols: Record<string, string> = { NPR: 'Rs ', INR: '₹', USD: '$' }

export function formatMoney(value: number, currency = 'USD'): string {
  return `${moneySymbols[currency] ?? `${currency} `}${numberFormatter.format(value)}`
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}

export function formatDelta(value: number): string {
  const prefix = value > 0 ? '+' : ''
  return `${prefix}${value.toFixed(1)}%`
}

const twoDigits = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const oneDigit = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

export function compactNumber(value: number): string {
  if (value >= 1_00_00_000) return `${twoDigits.format(value / 1_00_00_000)} Cr`
  if (value >= 1_00_000) return `${oneDigit.format(value / 1_00_000)} L`
  if (value >= 1_000) return `${oneDigit.format(value / 1_000)}K`
  return String(value)
}

export function indianFormat(value: number): string {
  const parts = String(value).split('.')
  let integer = parts[0]
  const lastThree = integer.slice(-3)
  let rest = integer.slice(0, -3)
  let grouped = lastThree
  while (rest.length > 2) {
    grouped = `${rest.slice(-2)},${grouped}`
    rest = rest.slice(0, -2)
  }
  if (rest) grouped = `${rest},${grouped}`
  return parts[1] ? `${grouped}.${parts[1]}` : grouped
}