import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  EXPIRING_SOON_DAYS,
  getWarrantyStatus,
  getWarrantySummary,
  parseLocalDate,
  resolveWarrantyExpiryDate,
} from './warrantyStatus.js'
import { formatCurrency, formatShortDate } from '../../../shared/utils/formatDate.js'

const REFERENCE_DATE = '2026-12-14'

describe('parseLocalDate', () => {
  it('interpreta YYYY-MM-DD como fecha local sin desplazamiento UTC', () => {
    const parsed = parseLocalDate('2025-01-15')
    assert.ok(parsed instanceof Date)
    assert.equal(parsed.getFullYear(), 2025)
    assert.equal(parsed.getMonth(), 0)
    assert.equal(parsed.getDate(), 15)
  })

  it('retorna null para valores vacíos o inválidos', () => {
    assert.equal(parseLocalDate(undefined), null)
    assert.equal(parseLocalDate(null), null)
    assert.equal(parseLocalDate(''), null)
    assert.equal(parseLocalDate('fecha-invalida'), null)
  })
})

describe('formatShortDate y formatCurrency', () => {
  it('formatea fechas consistentemente como 15 ene 2025 y maneja faltantes', () => {
    assert.equal(formatShortDate('2025-01-15'), '15 ene 2025')
    assert.equal(formatShortDate('2025-03-01'), '1 mar 2025')
    assert.equal(formatShortDate(''), 'Sin datos')
    assert.equal(formatShortDate(undefined), 'Sin datos')
  })

  it('formatea precios numéricos y faltantes', () => {
    assert.equal(formatCurrency(1200), '$1200')
    assert.equal(formatCurrency('800'), '$800')
    assert.equal(formatCurrency(undefined), 'Sin precio')
  })
})

describe('resolveWarrantyExpiryDate', () => {
  it('resuelve desde warranty.expiryDate o fallback purchaseDate + durationMonths', () => {
    const fromWarranty = resolveWarrantyExpiryDate({
      purchaseDate: '2024-01-15',
      durationMonths: 12,
      warranty: { expiryDate: '2025-01-15T03:00:00.000Z' },
    })
    assert.ok(fromWarranty)

    const fromProductFallback = resolveWarrantyExpiryDate({
      purchaseDate: '2025-03-01',
      durationMonths: 6,
    })
    assert.ok(fromProductFallback)
    assert.equal(fromProductFallback.getFullYear(), 2025)
    assert.equal(fromProductFallback.getMonth(), 8)
    assert.equal(fromProductFallback.getDate(), 1)
  })
})

describe('getWarrantyStatus', () => {
  it('usa regla de 30 días para por vencer', () => {
    assert.equal(EXPIRING_SOON_DAYS, 30)
  })

  it('clasifica vencida por 1 día y por 698 días', () => {
    const oneDayExpired = getWarrantyStatus('2026-12-13', REFERENCE_DATE)
    assert.equal(oneDayExpired.variant, 'expired')
    assert.equal(oneDayExpired.days, 1)
    assert.equal(oneDayExpired.stampDetail, 'hace 1 día')

    const longExpired = getWarrantyStatus('2025-01-15', REFERENCE_DATE)
    assert.equal(longExpired.variant, 'expired')
    assert.equal(longExpired.days, 698)
    assert.equal(longExpired.stampDetail, 'hace 698 días')
  })

  it('cuenta el día del vencimiento (0 días) como por vencer', () => {
    const expiresToday = getWarrantyStatus('2026-12-14', REFERENCE_DATE)
    assert.equal(expiresToday.variant, 'expiring-soon')
    assert.equal(expiresToday.days, 0)
    assert.equal(expiresToday.stampDetail, 'en 0 días')
  })

  it('clasifica exactamente 30 días como por vencer y 31 días como vigente', () => {
    const day30 = getWarrantyStatus('2027-01-13', REFERENCE_DATE)
    assert.equal(day30.variant, 'expiring-soon')
    assert.equal(day30.days, 30)
    assert.equal(day30.stampDetail, 'en 30 días')

    const day31 = getWarrantyStatus('2027-01-14', REFERENCE_DATE)
    assert.equal(day31.variant, 'valid')
    assert.equal(day31.days, 31)
    assert.equal(day31.stampDetail, 'quedan 31 días')
  })

  it('clasifica productos sin fecha calculable como unknown ("Sin datos") y nunca como vigente', () => {
    const fromUndefined = getWarrantyStatus(undefined, REFERENCE_DATE)
    assert.equal(fromUndefined.variant, 'unknown')
    assert.equal(fromUndefined.title, 'Sin datos')
    assert.equal(fromUndefined.stampDetail, 'sin fecha')

    const fromEmptyProduct = getWarrantyStatus({}, REFERENCE_DATE)
    assert.equal(fromEmptyProduct.variant, 'unknown')
    assert.equal(fromEmptyProduct.title, 'Sin datos')

    const fromInvalidDuration = getWarrantyStatus(
      { purchaseDate: '2025-01-15', durationMonths: 0 },
      REFERENCE_DATE
    )
    assert.equal(fromInvalidDuration.variant, 'unknown')
  })
})

describe('getWarrantySummary', () => {
  it('cuenta vencidas (>= 4), por vencer, vigentes y sin datos sin superposiciones', () => {
    const products = [
      // 4 vencidas
      { name: 'iPhone 15', purchaseDate: '2024-01-15', durationMonths: 12 }, // vence 2025-01-15
      { name: 'Lavadora Samsung', purchaseDate: '2025-03-01', durationMonths: 6 }, // vence 2025-09-01
      { name: 'Juego Llaves Allen', purchaseDate: '2025-08-15', durationMonths: 6 }, // vence 2026-02-15
      { name: 'Cafetera Nespresso', purchaseDate: '2025-07-01', durationMonths: 8 }, // vence 2026-03-01
      // 2 por vencer (incluyendo el día mismo)
      { name: 'Abrigo Invierno', warranty: { expiryDate: '2026-12-14' } },
      { name: 'Auriculares Sony', warranty: { expiryDate: '2027-01-10' } },
      // 2 vigentes
      { name: 'MacBook Pro', purchaseDate: '2024-06-15', durationMonths: 36 }, // vence 2027-06-15
      { name: 'Monitor Dell', warranty: { expiryDate: '2027-08-01' } },
      // 1 sin datos
      { name: 'Producto incompleto' },
    ]

    const summary = getWarrantySummary(products, REFERENCE_DATE)

    assert.equal(summary.total, 9)
    assert.equal(summary.expired, 4)
    assert.equal(summary.expiringSoon, 2)
    assert.equal(summary.valid, 2)
    assert.equal(summary.withoutData, 1)
    assert.equal(
      summary.valid + summary.expiringSoon + summary.expired + summary.withoutData,
      summary.total
    )

    // Verifica que el resumen coincide 1:1 con getWarrantyStatus por producto
    const expectedVariants = products.map(
      (item) => getWarrantyStatus(item, REFERENCE_DATE).variant
    )
    assert.equal(expectedVariants.filter((v) => v === 'expired').length, summary.expired)
    assert.equal(expectedVariants.filter((v) => v === 'expiring-soon').length, summary.expiringSoon)
    assert.equal(expectedVariants.filter((v) => v === 'valid').length, summary.valid)
    assert.equal(expectedVariants.filter((v) => v === 'unknown').length, summary.withoutData)
  })
})
