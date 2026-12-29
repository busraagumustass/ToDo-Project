// Tarihler yerel saate göre YYYY-AA-GG metni olarak tutulur; bu biçim doğrudan karşılaştırılabilir.
export function toDateString(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Öğle saati, yaz saati geçişlerinde günün kaymasını önler.
export function parseDate(value: string): Date {
  return new Date(`${value}T12:00:00`)
}

export function addDays(value: string, days: number): string {
  const date = parseDate(value)
  date.setDate(date.getDate() + days)
  return toDateString(date)
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }).format(parseDate(value))
}

export function formatLongDate(value: string): string {
  return new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }).format(parseDate(value))
}
