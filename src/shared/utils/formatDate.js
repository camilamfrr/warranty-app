import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { parseLocalDate } from '../../features/warranty/utils/warrantyStatus.js'

/**
 * Formats a date into a consistent Spanish short format: "15 ene 2025".
 * Returns "Sin datos" if the value cannot be parsed.
 */
export function formatShortDate(value) {
  const date = parseLocalDate(value)
  if (!date) {
    return 'Sin datos'
  }

  return format(date, 'd MMM yyyy', { locale: es }).replace(/\./g, '')
}

/**
 * Formats a product price cleanly (e.g., "$1200" or "$1200,50").
 */
export function formatCurrency(price) {
  if (price === undefined || price === null || price === '') {
    return 'Sin precio'
  }

  const numeric = typeof price === 'number' ? price : Number(String(price).trim())
  if (!Number.isFinite(numeric)) {
    return `$${String(price)}`
  }

  const formattedNumber = Number.isInteger(numeric)
    ? String(numeric)
    : numeric.toFixed(2).replace('.', ',')

  return `$${formattedNumber}`
}
