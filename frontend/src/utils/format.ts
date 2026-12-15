// Date, time and money formats used by the screens (English text, Mexican pesos)

const moneyFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'MXN',
  currencyDisplay: 'narrowSymbol',
})
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
const dayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
const shortDayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

export function formatMoney(value: number): string {
  return moneyFormat.format(value)
}

export function formatTime(value: string | Date): string {
  return timeFormat.format(new Date(value))
}

export function formatDay(value: string | Date): string {
  return dayFormat.format(new Date(value))
}

export function formatShortDay(value: string | Date): string {
  return shortDayFormat.format(new Date(value))
}

// "2026-12-05" without time: it is read as a local date so it does not move one day back
export function formatDateOnly(value: string): string {
  const [year, month, day] = value.split('-').map(Number)
  return dayFormat.format(new Date(year!, month! - 1, day!))
}

// YYYY-MM-DD of a date in local time (to compare days)
export function dayKey(value: string | Date): string {
  const date = new Date(value)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Value for <input type="datetime-local"> in local time
export function toDateTimeLocal(value: string | Date): string {
  const date = new Date(value)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${dayKey(date)}T${hours}:${minutes}`
}
