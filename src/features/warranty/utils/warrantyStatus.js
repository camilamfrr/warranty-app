import {
  addMonths,
  differenceInCalendarDays,
  isValid,
  parseISO,
  startOfDay,
} from 'date-fns'

export const EXPIRING_SOON_DAYS = 30

function formatDaysLabel(count) {
  return count === 1 ? 'día' : 'días'
}

/**
 * Parses a date value in local time. Date-only strings ("YYYY-MM-DD") and ISO
 * timestamps are parsed via date-fns `parseISO` so they never shift to the
 * previous day in negative UTC offsets.
 */
export function parseLocalDate(value) {
  if (!value) {
    return null
  }

  if (value instanceof Date) {
    return isValid(value) ? startOfDay(value) : null
  }

  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) {
      return null
    }
    const parsed = parseISO(trimmed)
    return isValid(parsed) ? startOfDay(parsed) : null
  }

  return null
}

/**
 * Resolves the warranty expiry date from either an explicit date string/Date
 * or a product/row object with `warranty.expiryDate`, `expiryDate`, or
 * `purchaseDate` + `durationMonths`.
 */
export function resolveWarrantyExpiryDate(input) {
  if (!input) {
    return null
  }

  if (typeof input === 'string' || input instanceof Date) {
    return parseLocalDate(input)
  }

  if (typeof input === 'object') {
    if (input.warranty?.expiryDate) {
      return parseLocalDate(input.warranty.expiryDate)
    }

    if (input.expiryDate) {
      return parseLocalDate(input.expiryDate)
    }

    if (
      input.purchaseDate &&
      typeof input.durationMonths === 'number' &&
      Number.isFinite(input.durationMonths) &&
      input.durationMonths > 0
    ) {
      const purchase = parseLocalDate(input.purchaseDate)
      return purchase ? startOfDay(addMonths(purchase, input.durationMonths)) : null
    }
  }

  return null
}

/**
 * Computes the single-source-of-truth warranty status for a product or expiry date.
 * - No calculable expiry -> 'unknown' ("Sin datos")
 * - daysRemaining < 0 -> 'expired' ("hace X días")
 * - 0 <= daysRemaining <= 30 (including expiry day) -> 'expiring-soon' ("en X días")
 * - daysRemaining > 30 -> 'valid' ("quedan X días")
 */
export function getWarrantyStatus(input, referenceDate = new Date()) {
  const expiry = resolveWarrantyExpiryDate(input)
  if (!expiry) {
    return {
      variant: 'unknown',
      title: 'Sin datos',
      days: null,
      daysRemaining: null,
      expiryDate: null,
      stampDetail: 'sin fecha',
      label: 'Sin datos',
      className: 'border-slate-200 bg-slate-50 text-slate-700',
    }
  }

  const today = parseLocalDate(referenceDate) ?? startOfDay(new Date())
  const daysRemaining = differenceInCalendarDays(expiry, today)

  if (daysRemaining < 0) {
    const elapsedDays = Math.abs(daysRemaining)
    const unit = formatDaysLabel(elapsedDays)
    return {
      variant: 'expired',
      title: 'Vencida',
      days: elapsedDays,
      daysRemaining,
      expiryDate: expiry,
      stampDetail: `hace ${elapsedDays} ${unit}`,
      label: `Vencida hace ${elapsedDays} ${unit}`,
      className: 'border-red-200 bg-red-50 text-red-700',
    }
  }

  if (daysRemaining <= EXPIRING_SOON_DAYS) {
    const unit = formatDaysLabel(daysRemaining)
    return {
      variant: 'expiring-soon',
      title: 'Por vencer',
      days: daysRemaining,
      daysRemaining,
      expiryDate: expiry,
      stampDetail: `en ${daysRemaining} ${unit}`,
      label: `En ${daysRemaining} ${unit}`,
      className: 'border-amber-200 bg-amber-50 text-amber-800',
    }
  }

  const unit = formatDaysLabel(daysRemaining)
  return {
    variant: 'valid',
    title: 'Vigente',
    days: daysRemaining,
    daysRemaining,
    expiryDate: expiry,
    stampDetail: `quedan ${daysRemaining} ${unit}`,
    label: `Quedan ${daysRemaining} ${unit}`,
    className: 'border-blue-200 bg-blue-50 text-blue-700',
  }
}

/**
 * Aggregates non-overlapping warranty status counts using `getWarrantyStatus`
 * so summary metrics always match the items shown in the timeline and cards,
 * and `valid + expiringSoon + expired + withoutData === total`.
 */
export function getWarrantySummary(items, referenceDate = new Date()) {
  let valid = 0
  let expiringSoon = 0
  let expired = 0
  let withoutData = 0

  for (const item of items) {
    const status = getWarrantyStatus(item, referenceDate)

    if (status.variant === 'expired') {
      expired += 1
    } else if (status.variant === 'expiring-soon') {
      expiringSoon += 1
    } else if (status.variant === 'valid') {
      valid += 1
    } else {
      withoutData += 1
    }
  }

  return {
    total: items.length,
    valid,
    expiringSoon,
    expired,
    withoutData,
  }
}
