export function formatRubles(kopecks: number | null, options?: { withSymbol?: boolean }): string {
  if (kopecks === null || Number.isNaN(kopecks)) {
    return '—'
  }
  const withSymbol = options?.withSymbol ?? true
  const rubles = kopecks / 100
  const formatted = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rubles)
  return withSymbol ? `${formatted}\u00A0₽` : formatted
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(value)
}

export function normalizeUnits(text: string): string {
  return text
    .replace(/(\d)\s+(м|мм|шт\.|раб\.)/g, '$1\u00A0$2')
    .replace(/(\d+-\d+)\s+(рабочих|раб\.)/g, '$1\u00A0$2')
}

export function pluralizePositions(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} позиция`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} позиции`
  return `${count} позиций`
}

export function pluralizePositionsShort(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count}\u00A0поз.`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count}\u00A0поз.`
  return `${count}\u00A0поз.`
}
