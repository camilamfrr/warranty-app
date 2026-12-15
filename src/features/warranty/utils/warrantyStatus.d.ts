export type WarrantyStatusVariant = 'expired' | 'expiring-soon' | 'valid' | 'unknown'

export type WarrantyStatusInput =
  | string
  | Date
  | {
      warranty?: { expiryDate?: string }
      expiryDate?: string
      purchaseDate?: string
      durationMonths?: number
    }
  | null
  | undefined

export interface WarrantyStatusResult {
  variant: WarrantyStatusVariant
  title: string
  days: number | null
  daysRemaining: number | null
  expiryDate: Date | null
  stampDetail: string
  label: string
  className: string
}

export interface WarrantySummary {
  total: number
  valid: number
  expiringSoon: number
  expired: number
  withoutData: number
}

export declare const EXPIRING_SOON_DAYS: 30

export function parseLocalDate(value: string | Date | null | undefined): Date | null

export function resolveWarrantyExpiryDate(input: WarrantyStatusInput): Date | null

export function getWarrantyStatus(
  input: WarrantyStatusInput,
  referenceDate?: string | Date
): WarrantyStatusResult

export function getWarrantySummary(
  items: readonly WarrantyStatusInput[],
  referenceDate?: string | Date
): WarrantySummary
