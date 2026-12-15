import { useState, useMemo } from 'react'
import { useProductStore } from '../store'
import { useWarrantyStore } from '../../warranty/store'
import {
  getWarrantyStatus,
  getWarrantySummary,
  type WarrantyStatusVariant,
} from '../../warranty/utils/warrantyStatus.js'
import type { productT } from '../types'
import type { warrantyT } from '../../warranty/types'

const WARRANTY_GROUP_ORDER: Record<WarrantyStatusVariant, number> = {
  expired: 0,
  'expiring-soon': 1,
  valid: 2,
  unknown: 3,
}

const SORT_ORDER = {
  BEFORE: -1,
  EQUAL: 0,
  AFTER: 1,
} as const

export type ProductRow = productT & { warranty?: warrantyT }

export function useProductFilters() {
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const products = useProductStore((storeState) => storeState.products)
  const warranties = useWarrantyStore((storeState) => storeState.warranties)

  const allProductsWithWarranty = useMemo<ProductRow[]>(() => {
    return products.map((product) => ({
      ...product,
      warranty: warranties.find((warranty) => warranty.id === product.id),
    }))
  }, [products, warranties])

  const warrantySummary = useMemo(
    () => getWarrantySummary(allProductsWithWarranty),
    [allProductsWithWarranty]
  )

  const filteredProductsWithWarranty = useMemo(() => {
    let matchingRows = allProductsWithWarranty

    if (searchQuery.trim()) {
      const searchQueryLowercased = searchQuery.trim().toLowerCase()
      matchingRows = matchingRows.filter((product) =>
        product.name.toLowerCase().includes(searchQueryLowercased)
      )
    }

    if (categoryFilter) {
      matchingRows = matchingRows.filter(
        (product) => product.category === categoryFilter
      )
    }

    return [...matchingRows].sort((firstProduct, secondProduct) => {
      const firstStatus = getWarrantyStatus(firstProduct)
      const secondStatus = getWarrantyStatus(secondProduct)

      const firstGroup = WARRANTY_GROUP_ORDER[firstStatus.variant]
      const secondGroup = WARRANTY_GROUP_ORDER[secondStatus.variant]

      if (firstGroup !== secondGroup) {
        return firstGroup - secondGroup
      }

      if (
        firstStatus.daysRemaining !== null &&
        secondStatus.daysRemaining !== null
      ) {
        if (firstStatus.daysRemaining !== secondStatus.daysRemaining) {
          return firstStatus.daysRemaining - secondStatus.daysRemaining
        }
      }

      if (firstStatus.expiryDate && secondStatus.expiryDate) {
        return firstStatus.expiryDate.getTime() - secondStatus.expiryDate.getTime()
      }

      if (firstStatus.expiryDate) return SORT_ORDER.BEFORE
      if (secondStatus.expiryDate) return SORT_ORDER.AFTER
      return SORT_ORDER.EQUAL
    })
  }, [allProductsWithWarranty, searchQuery, categoryFilter])

  const resetFilters = () => {
    setSearchQuery('')
    setCategoryFilter('')
  }

  const activeFilterCount = (searchQuery ? 1 : 0) + (categoryFilter ? 1 : 0)

  return {
    allProductsWithWarranty,
    filteredProductsWithWarranty,
    warrantySummary,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    resetFilters,
    totalProductCount: products.length,
    filteredProductCount: filteredProductsWithWarranty.length,
    activeFilterCount,
  }
}
